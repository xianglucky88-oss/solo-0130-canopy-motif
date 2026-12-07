export function evaluate(start, offsets, knots, frames, tolerance) {
  let total = 0;
  const evidence = [];
  knots.forEach((knot, index) => {
    const frame = frames[start + offsets[index]];
    let best;
    for (const peak of frame.peaks) {
      const difference = Math.abs(peak.hz - knot.hz);
      if (difference > tolerance) continue;
      const score = 1 - .65 * difference / tolerance;
      if (!best || score > best.score) best = { peak, score };
    }
    if (!best) return;
    total += best.score;
    evidence.push({ sample: frame.start, target: knot.hz, observed: best.peak.hz, ratio: best.peak.snr });
  });
  return { score: total / knots.length, coverage: evidence.length / knots.length, evidence };
}
