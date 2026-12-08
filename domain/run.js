import { decode } from './samples.js';
import { settings } from './settings.js';
import { motif } from './motif.js';
import { analyze } from './frames.js';
import { scan } from './search.js';
import { select } from './suppression.js';
import { observations } from './report.js';
import { overview } from './spectrogram.js';
import { envelope } from './waveform.js';
import { assertInput } from './validate.js';

export function scanSource(input) {
  assertInput(input && input.version === 1, '输入版本须为 1');
  const audio = decode(input.wave);
  const options = settings(input.settings);
  const template = motif(input.motif, audio.rate);
  const frames = analyze(audio, options);
  const candidates = scan(frames, template, options, audio.rate);
  return { audio, options, template, frames, candidates };
}

export function run(input) {
  const { audio, options, template, frames, candidates } = scanSource(input);
  const events = select(candidates, options.separation);
  return { version:1, label: template.label, rate:audio.rate, sampleCount:audio.samples.length,
    duration:audio.samples.length / audio.rate, analyzedSamples:frames.at(-1).start + options.frame,
    frameCount:frames.length, candidateCount:candidates.length, events:observations(events, audio.rate),
    wave:envelope(audio.samples,160), spectrum:overview(frames,audio,options) };
}
