(function (root, factory) {
  const engine = factory();
  if (typeof module === 'object' && module.exports) module.exports = engine;
  if (root) root.CalculatorEngine = engine;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  function tokenize(input) {
    const source = String(input).replace(/[×x]/g, '*').replace(/[÷]/g, '/').replace(/[−]/g, '-').replace(/\s+/g, '');
    const tokens = [];
    let i = 0;
    while (i < source.length) {
      const ch = source[i];
      if (/[0-9.]/.test(ch)) {
        let text = '', dots = 0;
        while (i < source.length && /[0-9.]/.test(source[i])) {
          if (source[i] === '.' && ++dots > 1) throw new Error('Invalid number');
          text += source[i++];
        }
        if (text === '.') throw new Error('Invalid number');
        // Support exponent notation produced by JavaScript for very large/small answers.
        if (/[eE]/.test(source[i] || '')) {
          text += source[i++];
          if (source[i] === '+' || source[i] === '-') text += source[i++];
          const exponentStart = i;
          while (i < source.length && /[0-9]/.test(source[i])) text += source[i++];
          if (i === exponentStart) throw new Error('Invalid number exponent');
        }
        tokens.push({ type: 'number', value: Number(text) });
      } else if ('+-*/()%'.includes(ch)) {
        tokens.push({ type: 'operator', value: ch }); i++;
      } else throw new Error('Unsupported character');
    }
    return tokens;
  }
  function evaluate(expression) {
    const tokens = tokenize(expression);
    if (!tokens.length) throw new Error('Empty expression');
    let p = 0;
    const peek = () => tokens[p];
    const take = () => tokens[p++];
    function expr() {
      let v = term();
      while (peek() && ['+', '-'].includes(peek().value)) {
        const op = take().value, r = term(); v = op === '+' ? v + r : v - r;
      }
      return v;
    }
    function term() {
      let v = unary();
      while (peek() && ['*', '/'].includes(peek().value)) {
        const op = take().value, r = unary();
        if (op === '/' && r === 0) throw new Error('Cannot divide by zero');
        v = op === '*' ? v * r : v / r;
      }
      return v;
    }
    function unary() {
      if (peek() && peek().value === '+') { take(); return unary(); }
      if (peek() && peek().value === '-') { take(); return -unary(); }
      return postfix();
    }
    function postfix() {
      let v = primary();
      while (peek() && peek().value === '%') { take(); v /= 100; }
      return v;
    }
    function primary() {
      const t = take();
      if (!t) throw new Error('Incomplete expression');
      if (t.type === 'number') return t.value;
      if (t.value === '(') {
        const v = expr();
        if (!peek() || take().value !== ')') throw new Error('Missing closing parenthesis');
        return v;
      }
      throw new Error('Unexpected operator');
    }
    const result = expr();
    if (p !== tokens.length) throw new Error('Invalid expression');
    if (!Number.isFinite(result)) throw new Error('Result is out of range');
    return Object.is(result, -0) ? 0 : result;
  }
  function format(value) {
    if (!Number.isFinite(value)) return 'Error';
    const rounded = Number((Object.is(value, -0) ? 0 : value).toPrecision(12));
    // Keep very small, non-zero answers visible instead of rounding them to 0.
    if (rounded !== 0 && Math.abs(rounded) < 1e-10) return rounded.toExponential(6);
    return rounded.toLocaleString('en-US', { maximumFractionDigits: 10, useGrouping: true });
  }
  return Object.freeze({ evaluate, format, tokenize });
});