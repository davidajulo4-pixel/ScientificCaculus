import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, formatNumber } from '../shared/engine.js';

function value(expression, options) {
  const result = evaluate(expression, options);
  assert.equal(result.ok, true, `${expression} failed: ${result.error}`);
  return result.value;
}

function near(actual, expected, label) {
  assert.ok(Math.abs(actual - expected) < 1e-9, `${label}: expected ${expected}, got ${actual}`);
}

test('arithmetic honours precedence and parentheses', () => {
  assert.equal(value('2+3*4'), 14);
  assert.equal(value('(2+3)*4'), 20);
  assert.equal(value('10-2-3'), 5);
  assert.equal(value('12/4/3'), 1);
  assert.equal(value('-5+3'), -2);
  assert.equal(value('2*-3'), -6);
});

test('power is right associative and binds tighter than unary minus', () => {
  assert.equal(value('2^3^2'), 512);
  assert.equal(value('-2^2'), -4);
  assert.equal(value('(-2)^2'), 4);
  assert.equal(value('9^0.5'), 3);
});

test('implicit multiplication and constants', () => {
  assert.equal(value('2pi'), 2 * Math.PI);
  assert.equal(value('3(4+1)'), 15);
  assert.equal(value('(1+1)(2+2)'), 8);
  near(value('2e'), 2 * Math.E, '2e');
  near(value('π'), Math.PI, 'pi glyph');
});

test('trigonometry respects the angle mode', () => {
  near(value('sin(30)', { angleMode: 'deg' }), 0.5, 'sin30 deg');
  near(value('sin(pi/2)'), 1, 'sin(pi/2) rad');
  near(value('cos(0)'), 1, 'cos0');
  near(value('asin(0.5)', { angleMode: 'deg' }), 30, 'asin deg');
  near(value('atan(1)', { angleMode: 'deg' }), 45, 'atan deg');
  assert.equal(evaluate('tan(90)', { angleMode: 'deg' }).ok, false);
});

test('logarithms, roots and factorials', () => {
  near(value('log(1000)'), 3, 'log10');
  near(value('ln(e)'), 1, 'ln');
  near(value('log2(8)'), 3, 'log2');
  near(value('sqrt(144)'), 12, 'sqrt');
  near(value('cbrt(27)'), 3, 'cbrt');
  assert.equal(value('5!'), 120);
  assert.equal(value('0!'), 1);
  assert.equal(value('3!+1'), 7);
  near(value('sqrt(9)!'), 6, 'factorial of function result');
});

test('percent, Ans and stored values', () => {
  near(value('50%'), 0.5, 'percent');
  near(value('200*10%'), 20, 'percent of');
  near(value('ans*2', { ans: 21 }), 42, 'ans');
});

test('invalid input reports a helpful error instead of NaN', () => {
  assert.equal(evaluate('1/0').ok, false);
  assert.equal(evaluate('sqrt(-4)').ok, false);
  assert.equal(evaluate('ln(0)').ok, false);
  assert.equal(evaluate('2+').ok, false);
  assert.equal(evaluate('(1+2').ok, false);
  assert.equal(evaluate('foo(2)').ok, false);
  assert.equal(evaluate('').ok, false);
  assert.equal(evaluate('2 & 3').ok, false);
  assert.match(evaluate('sqrt(-4)').error, /positive|at least/i);
});

test('formatNumber trims float noise and keeps big values readable', () => {
  assert.equal(formatNumber(0.1 + 0.2), '0.3');
  assert.equal(formatNumber(1 / 3), '0.333333333333');
  assert.equal(formatNumber(0), '0');
  assert.equal(formatNumber(-0), '0');
  assert.equal(formatNumber(1e21), '1e+21');
});
