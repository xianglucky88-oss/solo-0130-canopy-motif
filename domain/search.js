import { evaluate } from './similarity.js';
import { timing } from './timeline.js';
import { assertInput } from './validate.js';

export function scan(frames, template, options, rate) {
  const candidates = [];
  const tempos = timing(template, options, rate);
  assertInput(tempos.length, '帧移过大，模板中多个频率点落在同一帧');
  for (const { speed, offsets } of tempos) {
    const length = offsets.at(-1);
    for (let index = 0; index + length < frames.length; index++) {
      const match = evaluate(index, offsets, template.knots, frames, template.tolerance);
      if (match.coverage < options.coverage || match.score < options.threshold) continue;
      candidates.push({ ...match, speed, start: frames[index].start, end: frames[index + length].start + options.frame });
    }
  }
  return candidates;
}
