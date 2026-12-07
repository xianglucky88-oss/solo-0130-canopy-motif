export function envelope(samples, columns) {
  return Array.from({ length: columns }, (_, column) => {
    const start = Math.floor(column * samples.length / columns);
    const end = Math.floor((column + 1) * samples.length / columns);
    let min = samples[start];
    let max = min;
    for (let i = start + 1; i < end; i++) {
      min = Math.min(min, samples[i]);
      max = Math.max(max, samples[i]);
    }
    return [min, max];
  });
}
