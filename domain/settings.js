import { assertInput, range } from './validate.js';

export function settings(raw) {
  assertInput(raw && typeof raw === 'object', '缺少扫描参数');
  const size = raw.frame;
  assertInput([256,512,1024,2048].includes(size), '帧长须为 256、512、1024 或 2048');
  const hop = range(raw.hop, size / 4, size, '帧移', true);
  const speeds = raw.speeds;
  assertInput(Array.isArray(speeds) && speeds.length >= 1 && speeds.length <= 5 && new Set(speeds).size === speeds.length,
    '速度倍率须为 1 至 5 个不同数值');
  return {
    frame: size,
    hop,
    speeds: speeds.map(speed => range(speed, .6, 1.6, '速度倍率')),
    threshold: range(raw.threshold, .1, 1, '匹配得分阈值'),
    coverage: range(raw.coverage, .5, 1, '谱脊覆盖率下限'),
    separation: range(raw.separation, 0, 1, '区间相交阈值'),
    snr: range(raw.snr, 2, 250, '最小峰底比'),
  };
}
