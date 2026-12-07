import { assertInput } from './validate.js';

export function pcmBytes(base64) {
  assertInput(typeof base64 === 'string' && base64.length >= 60 && base64.length <= 1_600_000 &&
    base64.length % 4 === 0 && /^[A-Za-z0-9+/]+={0,2}$/.test(base64) && !/[^A-Za-z0-9+/=]/.test(base64),
    '录音数据须为不超过 1.2 MB 的 Base64 WAV');
  const file = Buffer.from(base64, 'base64');
  assertInput(file.subarray(0,4).toString() === 'RIFF' && file.subarray(8,12).toString() === 'WAVE', '需要 RIFF/WAVE 文件');
  assertInput(file.readUInt32LE(4) + 8 === file.length, 'RIFF 长度与录音内容不符');
  let fmt;
  let data;
  for (let offset = 12; offset < file.length;) {
    assertInput(offset + 8 <= file.length, '录音区块头截断');
    const id = file.toString('ascii', offset, offset + 4);
    const size = file.readUInt32LE(offset + 4);
    const begin = offset + 8;
    const end = begin + size;
    assertInput(end + (size % 2) <= file.length, '录音区块数据截断');
    if (id === 'fmt ') {
      assertInput(!fmt && size >= 16, '音频格式区块无效或重复');
      fmt = file.subarray(begin, end);
    }
    if (id === 'data') {
      assertInput(!data, '音频数据区块重复');
      data = file.subarray(begin, end);
    }
    offset = end + (size % 2);
  }
  assertInput(fmt && data, '缺少格式或音频区块');
  return { fmt, data };
}
