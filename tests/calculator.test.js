const test = require('node:test');
const assert = require('node:assert/strict');
const { evaluate, format, tokenize } = require('../calculator.js');

test('basic arithmetic', () => {
  assert.equal(evaluate('12+8'), 20);
  assert.equal(evaluate('9-14'), -5);
  assert.equal(evaluate('6×7'), 42);
  assert.equal(evaluate('81÷9'), 9);
});

test('operator precedence and parentheses', () => {
  assert.equal(evaluate('2+3*4'), 14);
  assert.equal(evaluate('(2+3)*4'), 20);
  assert.equal(evaluate('20/5*2'), 8);
});

test('decimals, unary signs and percentages', () => {
  assert.equal(evaluate('0.1+0.2'), 0.30000000000000004);
  assert.equal(evaluate('-5+2'), -3);
  assert.equal(evaluate('200*10%'), 20);
  assert.equal(evaluate('50%'), 0.5);
  assert.equal(evaluate('1e-11'), 1e-11);
  assert.equal(evaluate('1.5e+3'), 1500);
  assert.throws(() => evaluate('1e'), /invalid number exponent/i);
});

test('invalid input and divide-by-zero are rejected', () => {
  assert.throws(() => evaluate('8/0'), /divide by zero/i);
  assert.throws(() => evaluate('2+'), /incomplete|unexpected/i);
  assert.throws(() => evaluate('2..1'), /invalid number/i);
  assert.throws(() => evaluate('2+foo'), /unsupported/i);
  assert.throws(() => evaluate('(2+3'), /closing parenthesis/i);
});

test('result formatting removes floating-point noise', () => {
  assert.equal(format(0.30000000000000004), '0.3');
  assert.equal(format(1234567), '1,234,567');
  assert.equal(format(-0), '0');
  assert.equal(format(1e-11), '1.000000e-11');
  assert.equal(format(1e-10), '0.0000000001');
});

test('display operators tokenize correctly', () => {
  assert.deepEqual(tokenize('8×4−3÷2').map(x => x.value), [8, '*', 4, '-', 3, '/', 2]);
});