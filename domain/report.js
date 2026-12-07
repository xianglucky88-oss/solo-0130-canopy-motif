import { seconds } from './timeline.js';

export function observations(events, rate) {
  return events.map((event, index) => ({
    id: index + 1,
    fromSample: event.start,
    toSample: event.end,
    fromSeconds: seconds(event.start, rate),
    toSeconds: seconds(event.end, rate),
    tempo: event.speed,
    score: event.score,
    coverage: event.coverage,
    evidence: event.evidence.map(item => ({ ...item, at: seconds(item.sample, rate) })),
  }));
}
