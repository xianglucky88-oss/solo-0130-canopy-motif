import { assertInput, range } from './validate.js';

export const cueKey = cue => `${cue.start}:${cue.end}:${cue.speed}`;

export function annotations(input, count) {
  const raw = input ?? {};
  assertInput(typeof raw === 'object' && !Array.isArray(raw), '复听记录须为对象');
  const rejected = raw.exclude ?? [];
  const votes = raw.votes ?? [];
  assertInput(Array.isArray(rejected) && rejected.length <= 32 && Array.isArray(votes) && votes.length <= 40,
    '最多 32 个屏蔽区间及 40 条复听决定');
  const intervals = rejected.map(item => {
    const from = range(item?.from, 0, count - 1, '屏蔽起点', true);
    return { from, to: range(item?.to, from + 1, count, '屏蔽终点', true) };
  });
  const decisions = new Map();
  for (const vote of votes) {
    assertInput(typeof vote?.cue === 'string' && ['accept','reject'].includes(vote.action) && !decisions.has(vote.cue),
      '复听决定须引用唯一候选，并标记接受或拒绝');
    decisions.set(vote.cue, vote.action);
  }
  return { intervals, decisions };
}

export const masked = (cue, intervals) => intervals.some(({ from, to }) => cue.start < to && from < cue.end);
