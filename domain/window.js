export function hann(length) {
  return Float64Array.from({ length }, (_, index) => .5 - .5 * Math.cos(2 * Math.PI * index / (length - 1)));
}

export function frameSignal(samples, start, window) {
  const length = window.length;
  let sum = 0;
  for (let index = 0; index < length; index++) sum += samples[start + index];
  const average = sum / length;
  return window.map((weight, index) => (samples[start + index] - average) * weight);
}
