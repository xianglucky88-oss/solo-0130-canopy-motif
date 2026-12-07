export function overview(frames, audio, options) {
  const width = 140;
  const height = 64;
  const bucketCount = frames[0].power.length;
  const values = [];
  for (let x = 0; x < width; x++) {
    // Associate the visual column with original sample time, including the final window tail.
    const time = (x + .5) * audio.samples.length / width;
    const nearest = Math.round((time - options.frame / 2) / options.hop);
    const frame = frames[Math.max(0, Math.min(frames.length - 1, nearest))];
    for (let row = 0; row < height; row++) {
      const begin = Math.floor(row * bucketCount / height);
      const end = Math.floor((row + 1) * bucketCount / height);
      let peak = 1e-12;
      for (let b = begin; b < end; b++) peak = Math.max(peak, frame.power[b]);
      values.push(Math.max(0, Math.min(255, Math.round((Math.log10(peak) + 8) * 42.5))));
    }
  }
  return { width, height, values, upperHz: audio.rate / 2 };
}
