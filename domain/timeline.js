export function timing(template, options, rate) {
  return options.speeds.map(speed => ({
    speed,
    offsets: template.knots.map(knot => Math.round(knot.ms * rate / (1000 * speed * options.hop))),
  })).filter(({ offsets }) => new Set(offsets).size === offsets.length);
}

export function seconds(sample, rate) {
  return sample / rate;
}
