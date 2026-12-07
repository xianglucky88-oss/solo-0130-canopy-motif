export function select(candidates, overlap) {
  const kept = [];
  function collides(a,b) {
    const shared = Math.min(a.end,b.end) - Math.max(a.start,b.start);
    return shared > 0 && shared / Math.min(a.end - a.start, b.end - b.start) >= overlap;
  }
  candidates.sort((a,b) => b.score - a.score || b.coverage - a.coverage || a.start - b.start || a.speed - b.speed);
  for (const candidate of candidates) {
    if (!kept.some(row => collides(row,candidate))) kept.push(candidate);
    if (kept.length === 40) break;
  }
  return kept.sort((a,b) => a.start - b.start || b.score - a.score);
}
