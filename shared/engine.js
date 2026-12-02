/**
 * Scientific expression engine shared by the browser client and the API server.
 *
 * Grammar (recursive descent, right-associative power):
 *   expression := term (('+' | '-') term)*
 *   term       := unary (('*' | '/' | implicit) unary)*
 *   unary      := ('+' | '-') unary | power
 *   power      := postfix ('^' unary)?
 *   postfix    := primary ('!' | '%')*
 *   primary    := number | constant | '(' expression ')' | function [ '(' expression ')' ]
 */

export class CalcError extends Error {
  constructor(message) {
    super(message);
    this.name = 'CalcError';
  }
}

/**
 * @typedef {{ ok: true, value: number, formatted: string } | { ok: false, error: string }} EvalResult
 * @typedef {{ angleMode?: 'deg' | 'rad', ans?: number, variables?: Record<string, number> }} EvalOptions
 */

export const CONSTANTS = Object.freeze({
  pi: Math.PI,
  e: Math.E,
  tau: Math.PI * 2,
  phi: (1 + Math.sqrt(5)) / 2,
});

const LANCZOS = [
  676.5203681218851,
  -1259.1392167224028,
  771.32342877765313,
  -176.61502916214059,
  12.507343278686905,
  -0.13857109526572012,
  9.9843695780195716e-6,
  1.5056327351493116e-7,
];

function gamma(z) {
  if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z));
  const x = z - 1;
  let acc = 0.99999999999980993;
  for (let i = 0; i < LANCZOS.length; i += 1) acc += LANCZOS[i] / (x + i + 1);
  const t = x + LANCZOS.length - 0.5;
  return Math.sqrt(2 * Math.PI) * Math.pow(t, x + 0.5) * Math.exp(-t) * acc;
}

/**
 * @param {number} value
 * @returns {number}
 */
export function factorial(value) {
  if (!Number.isFinite(value)) throw new CalcError('Factorial needs a finite number');
  if (Number.isInteger(value)) {
    if (value < 0) throw new CalcError('Factorial is undefined for negative numbers');
    if (value > 170) throw new CalcError('Factorial is too large to compute');
    let result = 1;
    for (let i = 2; i <= value; i += 1) result *= i;
    return result;
  }
  const result = gamma(value + 1);
  if (!Number.isFinite(result)) throw new CalcError('Factorial is undefined for that value');
  return result;
}

function toRadians(value, ctx) {
  return ctx.angleMode === 'deg' ? (value * Math.PI) / 180 : value;
}

function fromRadians(value, ctx) {
  return ctx.angleMode === 'deg' ? (value * 180) / Math.PI : value;
}

const FUNCTIONS = {
  sin: (x, ctx) => Math.sin(toRadians(x, ctx)),
  cos: (x, ctx) => Math.cos(toRadians(x, ctx)),
  tan: (x, ctx) => {
    const radians = toRadians(x, ctx);
    if (Math.abs(Math.cos(radians)) < 1e-12) throw new CalcError('tan is undefined at this angle');
    return Math.tan(radians);
  },
  asin: (x, ctx) => {
    if (x < -1 || x > 1) throw new CalcError('asin needs a value between -1 and 1');
    return fromRadians(Math.asin(x), ctx);
  },
  acos: (x, ctx) => {
    if (x < -1 || x > 1) throw new CalcError('acos needs a value between -1 and 1');
    return fromRadians(Math.acos(x), ctx);
  },
  atan: (x, ctx) => fromRadians(Math.atan(x), ctx),
  sinh: (x) => Math.sinh(x),
  cosh: (x) => Math.cosh(x),
  tanh: (x) => Math.tanh(x),
  asinh: (x) => Math.asinh(x),
  acosh: (x) => {
    if (x < 1) throw new CalcError('acosh needs a value of at least 1');
    return Math.acosh(x);
  },
  atanh: (x) => {
    if (x <= -1 || x >= 1) throw new CalcError('atanh needs a value between -1 and 1');
    return Math.atanh(x);
  },
  ln: (x) => {
    if (x <= 0) throw new CalcError('ln needs a positive value');
    return Math.log(x);
  },
  log: (x) => {
    if (x <= 0) throw new CalcError('log needs a positive value');
    return Math.log10(x);
  },
  log10: (x) => {
    if (x <= 0) throw new CalcError('log needs a positive value');
    return Math.log10(x);
  },
  log2: (x) => {
    if (x <= 0) throw new CalcError('log2 needs a positive value');
    return Math.log2(x);
  },
  sqrt: (x) => {
    if (x < 0) throw new CalcError('sqrt needs a value of at least 0');
    return Math.sqrt(x);
  },
  cbrt: (x) => Math.cbrt(x),
  abs: (x) => Math.abs(x),
  exp: (x) => Math.exp(x),
  floor: (x) => Math.floor(x),
  ceil: (x) => Math.ceil(x),
  round: (x) => Math.round(x),
  sign: (x) => Math.sign(x),
  fact: (x) => factorial(x),
};

function isKnownName(name) {
  return name in CONSTANTS || name in FUNCTIONS || name === 'ans';
}

/**
 * Turn user input into tokens. Accepts calculator glyphs as a convenience.
 * @param {string} input
 */
function tokenize(input) {
  const source = input
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/[−–—]/g, '-')
    .replace(/√/g, 'sqrt')
    .replace(/π/g, 'pi')
    .replace(/τ/g, 'tau')
    .replace(/\s+/g, '');

  const tokens = [];
  let i = 0;
  while (i < source.length) {
    const ch = source[i];

    if (/[0-9.]/.test(ch)) {
      const match = /^[0-9]*\.?[0-9]+(?:[eE][+-]?[0-9]+)?/.exec(source.slice(i));
      if (!match) throw new CalcError(`Unexpected character "${ch}"`);
      tokens.push({ type: 'number', value: Number(match[0]), raw: match[0] });
      i += match[0].length;
      continue;
    }

    if (/[a-zA-Z]/.test(ch)) {
      const letters = /^[a-zA-Z]+/.exec(source.slice(i))[0];
      const digits = /^[0-9]+/.exec(source.slice(letters.length + i));
      // Names such as log2 / log10 keep their digits, but "sin30" stays sin(30).
      const candidate = digits ? `${letters}${digits[0]}`.toLowerCase() : '';
      const name = candidate && isKnownName(candidate) ? candidate : letters.toLowerCase();
      tokens.push({ type: 'ident', name, raw: name });
      i += name.length;
      continue;
    }

    if ('+-*/^!%'.includes(ch)) {
      tokens.push({ type: 'operator', value: ch, raw: ch });
      i += 1;
      continue;
    }

    if (ch === '(' || ch === ')') {
      tokens.push({ type: ch === '(' ? 'lparen' : 'rparen', raw: ch });
      i += 1;
      continue;
    }

    throw new CalcError(`Unexpected character "${ch}"`);
  }

  return tokens;
}

function createParser(tokens, ctx) {
  let pos = 0;
  const peek = () => tokens[pos];
  const advance = () => tokens[pos++];

  function describe(token) {
    return token ? `"${token.raw}"` : 'end of expression';
  }

  function parseExpression() {
    let value = parseTerm();
    for (;;) {
      const token = peek();
      if (!token || token.type !== 'operator' || (token.value !== '+' && token.value !== '-')) break;
      advance();
      const right = parseTerm();
      value = token.value === '+' ? value + right : value - right;
    }
    return value;
  }

  function parseTerm() {
    let value = parseUnary();
    for (;;) {
      const token = peek();
      if (!token) break;
      if (token.type === 'operator' && (token.value === '*' || token.value === '/')) {
        advance();
        const right = parseUnary();
        if (token.value === '*') {
          value *= right;
        } else {
          if (right === 0) throw new CalcError('Cannot divide by zero');
          value /= right;
        }
        continue;
      }
      if (token.type === 'number' || token.type === 'ident' || token.type === 'lparen') {
        value *= parseUnary();
        continue;
      }
      break;
    }
    return value;
  }

  function parseUnary() {
    const token = peek();
    if (token && token.type === 'operator' && (token.value === '-' || token.value === '+')) {
      advance();
      const value = parseUnary();
      return token.value === '-' ? -value : value;
    }
    return parsePower();
  }

  function parsePower() {
    const base = parsePostfix();
    const token = peek();
    if (token && token.type === 'operator' && token.value === '^') {
      advance();
      const exponent = parseUnary();
      return Math.pow(base, exponent);
    }
    return base;
  }

  function parsePostfix() {
    let value = parsePrimary();
    for (;;) {
      const token = peek();
      if (token && token.type === 'operator' && token.value === '!') {
        advance();
        value = factorial(value);
        continue;
      }
      if (token && token.type === 'operator' && token.value === '%') {
        advance();
        value /= 100;
        continue;
      }
      break;
    }
    return value;
  }

  function parsePrimary() {
    const token = advance();
    if (!token) throw new CalcError('Unexpected end of expression');

    if (token.type === 'number') return token.value;

    if (token.type === 'lparen') {
      const value = parseExpression();
      const closing = peek();
      if (!closing || closing.type !== 'rparen') throw new CalcError('Missing closing parenthesis');
      advance();
      return value;
    }

    if (token.type === 'ident') {
      const name = token.name;
      if (name in ctx.variables) return ctx.variables[name];
      if (name in CONSTANTS) return CONSTANTS[name];
      const fn = FUNCTIONS[name];
      if (!fn) throw new CalcError(`Unknown function "${token.raw}"`);

      const next = peek();
      if (!next || next.type !== 'lparen') {
        // Allow the compact form "sqrt9" as well as "sqrt(9)".
        return fn(parseUnary(), ctx);
      }
      advance();
      const argument = parseExpression();
      const closing = peek();
      if (!closing || closing.type !== 'rparen') throw new CalcError('Missing closing parenthesis');
      advance();
      return fn(argument, ctx);
    }

    throw new CalcError(`Unexpected ${describe(token)}`);
  }

  return {
    parse() {
      if (tokens.length === 0) throw new CalcError('Enter an expression');
      const value = parseExpression();
      const leftover = peek();
      if (leftover) throw new CalcError(`Unexpected ${describe(leftover)}`);
      return value;
    },
  };
}

/**
 * Format a number for display: trims float noise, avoids exponent spam.
 * @param {number} value
 * @returns {string}
 */
export function formatNumber(value) {
  if (!Number.isFinite(value)) return 'Error';
  if (value === 0 || Object.is(value, -0)) return '0';
  const magnitude = Math.abs(value);
  if (magnitude >= 1e12 || magnitude < 1e-9) {
    return value
      .toExponential(8)
      .replace(/(\.\d*?)0+e/, '$1e')
      .replace(/\.e/, 'e');
  }
  return String(Number(value.toPrecision(12)));
}

/**
 * Evaluate an expression.
 * @param {string} expression
 * @param {EvalOptions} [options]
 * @returns {EvalResult}
 */
export function evaluate(expression, options = {}) {
  const ctx = {
    angleMode: options.angleMode === 'deg' ? 'deg' : 'rad',
    variables: {
      ans: Number.isFinite(options.ans) ? Number(options.ans) : 0,
      ...(options.variables ?? {}),
    },
  };

  try {
    if (typeof expression !== 'string') throw new CalcError('Expression must be text');
    const tokens = tokenize(expression);
    const value = createParser(tokens, ctx).parse();
    if (Number.isNaN(value)) throw new CalcError('Result is not a number');
    if (!Number.isFinite(value)) throw new CalcError('Result is too large to display');
    return { ok: true, value, formatted: formatNumber(value) };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof CalcError ? error.message : 'Invalid expression',
    };
  }
}
