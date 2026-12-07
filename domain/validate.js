export class InputError extends Error {}

export function assertInput(valid, message) {
  if (!valid) throw new InputError(message);
}

export function range(number, min, max, label, integral = false) {
  assertInput(Number.isFinite(number) && number >= min && number <= max && (!integral || Number.isInteger(number)),
    `${label}须为 ${min} 至 ${max}${integral ? ' 的整数' : ' 之间的数值'}`);
  return number;
}
