import * as Calculate from './Calculate';

export type Level = 0 | 1 | 2;
export type Operation = keyof typeof operations;
export const roundLength = 10;

export const operations = {
  add: { symbol: '+', calculate: Calculate.add },
  sub: { symbol: '−', calculate: Calculate.sub },
  multiply: { symbol: '×', calculate: Calculate.multiply },
  div: { symbol: '÷', calculate: Calculate.div },
  mod: { symbol: '%', calculate: Calculate.mod },
  divide: { symbol: '÷', calculate: Calculate.divide },
  power: { symbol: '^', calculate: Calculate.power },
};

const operationsByLevel: Record<Level, readonly Operation[]> = {
  0: ['add', 'sub'],
  1: ['add', 'sub', 'multiply', 'div', 'mod'],
  2: ['add', 'sub', 'multiply', 'div', 'mod', 'divide', 'power'],
};

export function availableOperations(level: Level) {
  return operationsByLevel[level];
}

export function getLevel(value?: string): Level {
  if (value === '1') return 1;
  if (value === '2') return 2;
  return 0;
}

function randomInt(min: number, max: number) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

export function getNum(k: number) {
  if (k === 0) return randomInt(0, 9);
  if (k === 1) return randomInt(10, 50);
  return randomInt(0, 100);
}

export function makeQuestion(level: Level, operation: Operation) {
  const usesDivisor = operation === 'div' || operation === 'mod' || operation === 'divide';
  const mediumProduct = level === 1 && (operation === 'multiply' || usesDivisor);
  const left = level === 0 ? randomInt(10, 99) : mediumProduct ? getNum(1) : getNum(2);
  let right = getNum(level === 0 || mediumProduct ? 0 : 2);

  if (usesDivisor) right = randomInt(1, mediumProduct ? 9 : 100);
  if (operation === 'power') right = randomInt(0, 3);

  const result = operations[operation].calculate(left, right);
  const answer = operation === 'divide' ? Number(result.toFixed(2)) : result;
  return { left, right, operation, answer };
}

function shuffle<T>(items: readonly T[]) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = randomInt(0, i);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function makeRound(level: Level) {
  const available = availableOperations(level);
  // Represent every operation at least once, then fill the remaining slots.
  const selected = shuffle(available);
  while (selected.length < roundLength) {
    selected.push(available[randomInt(0, available.length - 1)]);
  }
  return shuffle(selected).map((operation) => makeQuestion(level, operation));
}

export function showMessage(correct: boolean, messages: { correct: readonly string[]; wrong: readonly string[] }) {
  const options = correct ? messages.correct : messages.wrong;
  return options[randomInt(0, options.length - 1)];
}

export function showGrade(correct: number, total: number) {
  const score = total ? Number(((correct / total) * 10).toFixed(2)) : 0;
  const grade = Math.floor(score);
  const band = grade < 6 ? 0 : grade - 5;
  return { score, band };
}

export function readAnswer(input: string) {
  return /^-?\d+(?:\.\d{0,2})?$/.test(input) ? Number(input) : null;
}
