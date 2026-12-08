import { waveFile } from './pcm-encode.js';
import { cueKey } from './review-annotations.js';
import { assertInput } from './validate.js';

export function montage(audio, accepted) {
  if (!accepted.length) return null;
  const gap = Math.round(audio.rate * .15);
  let cursor = 0;
  const map = accepted.map(({ start, end, speed }) => {
    const row = { cue: cueKey({ start, end, speed }), sourceFrom: start, sourceTo: end,
      clipFrom: cursor, clipTo: cursor + end - start };
    cursor = row.clipTo + gap;
    return row;
  });
  const length = map.at(-1).clipTo;
  assertInput(length <= audio.rate * 12, '已接受片段合辑超过 12 秒');
  const output = new Float64Array(length);
  for (const row of map) output.set(audio.samples.subarray(row.sourceFrom, row.sourceTo), row.clipFrom);
  return { rate: audio.rate, map, wave: waveFile(length, audio.rate, index => output[index]) };
}
