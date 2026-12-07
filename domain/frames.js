import { hann, frameSignal } from './window.js';
import { spectrum } from './fft.js';
import { ridges } from './ridge.js';
import { assertInput } from './validate.js';

export function analyze(audio, options) {
  const { rate, samples } = audio;
  const frameCount = 1 + Math.floor((samples.length - options.frame) / options.hop);
  assertInput(frameCount >= 2, '录音须覆盖至少两个完整分析窗');
  assertInput(frameCount * options.frame <= 2_400_000, '频谱计算量超限，请缩短录音或增大帧移');
  const window = hann(options.frame);
  return Array.from({ length: frameCount }, (_, id) => {
    const start = id * options.hop;
    const power = spectrum(frameSignal(samples, start, window));
    return { start, power, peaks: ridges(power, rate, options.frame, options.snr) };
  });
}
