export function spectrum(real) {
  const imaginary = new Float64Array(real.length);
  const size = real.length;
  for (let i = 1, j = 0; i < size; i++) {
    let half = size >> 1;
    while (j & half) {
      j ^= half;
      half >>= 1;
    }
    j ^= half;
    if (i < j) [real[i], real[j]] = [real[j], real[i]];
  }
  for (let period = 2; period <= size; period *= 2) {
    const half = period / 2;
    const omega = -2 * Math.PI / period;
    for (let index = 0; index < half; index++) {
      const c = Math.cos(omega * index);
      const s = Math.sin(omega * index);
      for (let start = index; start < size; start += period) {
        const second = start + half;
        const re = real[second] * c - imaginary[second] * s;
        const im = real[second] * s + imaginary[second] * c;
        real[second] = real[start] - re;
        imaginary[second] = imaginary[start] - im;
        real[start] += re;
        imaginary[start] += im;
      }
    }
  }
  return Float64Array.from({ length: size / 2 + 1 }, (_, i) => (real[i] ** 2 + imaginary[i] ** 2) / size ** 2);
}
