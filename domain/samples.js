import { pcmBytes } from './wave.js';
import { assertInput, range } from './validate.js';

export function decode(base64) {
  const { fmt, data } = pcmBytes(base64);
  assertInput(fmt.readUInt16LE(0) === 1 && fmt.readUInt16LE(2) === 1 && fmt.readUInt16LE(14) === 16,
    '仅接受单声道 16 位 PCM WAV');
  const rate = range(fmt.readUInt32LE(4), 8000, 48000, '采样率', true);
  assertInput(fmt.readUInt32LE(8) === rate * 2 && fmt.readUInt16LE(12) === 2 && data.length % 2 === 0,
    'PCM 帧规格无效');
  assertInput(data.length <= rate * 2 * 12 && data.length > 0, '录音时长须在 0 至 12 秒');
  const samples = Float64Array.from({ length: data.length / 2 }, (_, i) => data.readInt16LE(i * 2) / 32768);
  return { rate, samples };
}
