import { assertInput, range } from './validate.js';

export function motif(raw, rate) {
  assertInput(raw && typeof raw === 'object' && typeof raw.label === 'string' &&
    raw.label.trim() && raw.label.length <= 60, '鸣句名称须在 1 至 60 字内');
  assertInput(Array.isArray(raw.knots) && raw.knots.length >= 3 && raw.knots.length <= 16, '鸣句须有 3 至 16 个频率点');
  const knots = raw.knots.map((point, index) => {
    assertInput(point && typeof point === 'object', '频率点格式无效');
    const ms = range(point.ms, 0, 1500, '模板时刻');
    assertInput(index ? ms > raw.knots[index - 1].ms : ms === 0, '模板从 0 毫秒起且时刻严格递增');
    return { ms, hz: range(point.hz, 40, rate / 2 - 1, '模板频率') };
  });
  return { label: raw.label.trim(), knots, tolerance: range(raw.tolerance, 20, 1600, '频率容差') };
}
