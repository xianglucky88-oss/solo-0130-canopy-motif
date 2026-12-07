export function floorOf(power, index) {
  let noise = 0;
  let n = 0;
  for (let offset = -8; offset <= 8; offset++) {
    const bucket = index + offset;
    if (Math.abs(offset) <= 2 || bucket < 1 || bucket >= power.length) continue;
    noise += power[bucket];
    n += 1;
  }
  return Math.max(1e-9, noise / Math.max(1,n));
}
