import { floorOf } from './noise.js';

export function ridges(power, rate, frameSize, threshold) {
  const peaks = [];
  const spacing = rate / frameSize;
  for (let index = 1; index + 1 < power.length; index++) {
    const [low, center, high] = [power[index - 1], power[index], power[index + 1]];
    if (center <= low || center < high || center < 1e-7) continue;
    const powerRatio = center / floorOf(power, index);
    if (powerRatio < threshold) continue;
    const curvature = low + high - 2 * center;
    const offset = curvature ? .5 * (low - high) / curvature : 0;
    peaks.push({ hz: spacing * (index + offset), power: center, snr: powerRatio });
  }
  return peaks.sort((a,b) => b.power - a.power || a.hz - b.hz).slice(0, 12);
}
