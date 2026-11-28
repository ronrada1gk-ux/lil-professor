export function add(x: number, y: number) {
  return x + y;
}

export function sub(x: number, y: number) {
  return x - y;
}

export function multiply(x: number, y: number) {
  let product = 0;
  for (let i = 0; i < y; i++) product = add(product, x);
  return product;
}

export function power(x: number, y: number) {
  let result = 1;
  for (let i = 0; i < y; i++) {
    result = x < 0 ? -multiply(result, -x) : multiply(result, x);
  }
  return result;
}

function divisionWithRemainder(x: number, y: number) {
  if (y <= 0) throw new RangeError('The divisor must be positive.');
  let quotient = 0;
  // Starting with the absolute value also lets mod return a signed remainder.
  let remainder = Math.abs(x);
  while (remainder >= y) {
    remainder = sub(remainder, y);
    quotient++;
  }
  return {
    quotient: x < 0 && quotient !== 0 ? -quotient : quotient,
    remainder: x < 0 && remainder !== 0 ? -remainder : remainder,
  };
}

export function div(x: number, y: number) {
  return divisionWithRemainder(x, y).quotient;
}

export function divide(x: number, y: number) {
  if (y <= 0) throw new RangeError('The divisor must be positive.');
  return x / y;
}

export function mod(x: number, y: number) {
  return divisionWithRemainder(x, y).remainder;
}
