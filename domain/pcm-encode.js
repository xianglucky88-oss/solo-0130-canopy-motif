export function waveFile(sampleCount, rate, getSample) {
  const output = Buffer.alloc(44 + 2 * sampleCount);
  output.write('RIFF',0);
  output.writeUInt32LE(output.length - 8,4);
  output.write('WAVEfmt ',8);
  output.writeUInt32LE(16,16);
  output.writeUInt16LE(1,20);
  output.writeUInt16LE(1,22);
  output.writeUInt32LE(rate,24);
  output.writeUInt32LE(rate * 2,28);
  output.writeUInt16LE(2,32);
  output.writeUInt16LE(16,34);
  output.write('data',36);
  output.writeUInt32LE(sampleCount * 2,40);
  for (let sample = 0; sample < sampleCount; sample++) {
    const value = Math.max(-32768,Math.min(32767,Math.round(getSample(sample) * 32768)));
    output.writeInt16LE(value,44 + sample * 2);
  }
  return output.toString('base64');
}
