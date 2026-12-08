import { cueKey, masked } from './review-annotations.js';
import { collides, select } from './suppression.js';
import { assertInput } from './validate.js';

export function adjudicate(candidates, { intervals, decisions }, threshold) {
  const indexed = new Map(candidates.map(cue => [cueKey(cue), cue]));
  const accepted = [];
  const pending = [];
  for (const [key, action] of decisions) {
    const cue = indexed.get(key);
    assertInput(cue, `候选号已失效：${key}`);
    if (action === 'reject') continue;
    assertInput(!masked(cue, intervals), `已接受候选落入屏蔽区：${key}`);
    assertInput(!accepted.some(prior => collides(prior, cue, threshold)), '已接受候选相互重叠');
    accepted.push(cue);
  }
  for (const cue of candidates) {
    if (decisions.has(cueKey(cue)) || masked(cue, intervals)) continue;
    if (accepted.some(prior => collides(prior, cue, threshold))) continue;
    pending.push(cue);
  }
  return { accepted: accepted.sort((a,b) => a.start - b.start), pending: select(pending, threshold),
    maskedCount: candidates.filter(cue => masked(cue, intervals)).length };
}
