import { example } from './example.js';
import { scanSource } from './run.js';
import { observations } from './report.js';
import { annotations, cueKey } from './review-annotations.js';
import { adjudicate } from './review-selection.js';
import { montage } from './cue-montage.js';

export function reviewRecording(input) {
  const { audio, candidates, options } = scanSource(input);
  const decisions = annotations(input.review, audio.samples.length);
  const result = adjudicate(candidates, decisions, options.separation);
  const summarize = cues => observations(cues, audio.rate).map((row,index) => ({ ...row, cue: cueKey(cues[index]) }));
  return { rate: audio.rate, maskedCount: result.maskedCount, accepted: summarize(result.accepted),
    pending: summarize(result.pending), montage: montage(audio, result.accepted) };
}

export function listeningSample() {
  return { ...example(), review: { exclude: [{ from: 0, to: 1000 }], votes: [] } };
}
