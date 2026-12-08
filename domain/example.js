import { waveFile } from './pcm-encode.js';

export { waveFile };

export function example() {
  const rate = 8000;
  const frequencies = [725, 1040, 912, 1210, 990];
  const starts = [.45, 1.75];
  return {
    version:1,
    wave:waveFile(rate * 3, rate, index => {
      const t = index / rate;
      const baseline = .025 * Math.sin(t * 243 * 2 * Math.PI);
      const start = starts.find(item => t >= item && t < item + .5);
      if (start === undefined) return baseline;
      const local = t - start;
      const section = Math.floor(local / .10);
      const within = local - section * .10;
      const ramp = Math.min(1, within / .008, (.10 - within) / .008);
      return baseline + .52 * ramp * Math.sin(t * frequencies[section] * Math.PI * 2);
    }),
    motif:{ label:'林隙五节', tolerance:64, knots:frequencies.map((hz,index) => ({ ms:index * 100, hz })) },
    settings:{ frame:256, hop:64, speeds:[.9,1,1.1], threshold:.85, coverage:1, separation:.48, snr:9 },
  };
}
