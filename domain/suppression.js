export function overlapRatio(a,b) {
  const shared = Math.min(a.end,b.end) - Math.max(a.start,b.start);
  return Math.max(0, shared) / Math.min(a.end - a.start, b.end - b.start);
}

export function collides(a,b,overlap) {
  const ratio = overlapRatio(a,b);
  return ratio > 0 && ratio >= overlap;
}

export function select(candidates, overlap) {
  const kept = [];
  candidates.sort((a,b) => b.score - a.score || b.coverage - a.coverage || a.start - b.start || a.speed - b.speed);
  for (const candidate of candidates) {
    if (!kept.some(row => collides(row,candidate,overlap))) kept.push(candidate);
    if (kept.length === 40) break;
  }
  return kept.sort((a,b) => a.start - b.start || b.score - a.score);
}
