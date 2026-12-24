(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const display = $('#display'), expressionView = $('#expression'), hint = $('#displayHint');
  const keypad = $('#keypad'), historyList = $('#historyList');
  const HISTORY_KEY = 'nova-calc-history-v1', THEME_KEY = 'nova-calc-theme-v1';
  let expression = '', justCalculated = false, history = loadHistory();

  function loadHistory() {
    try {
      const items = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      return Array.isArray(items) ? items.filter(x => x && typeof x.expression === 'string' && typeof x.result === 'string').slice(0, 8) : [];
    } catch { return []; }
  }
  function saveHistory() { try { localStorage.setItem(HISTORY_KEY, JSON.stringify(history)); } catch {} }
  function render() {
    expressionView.textContent = expression || '\u00a0';
    if (!expression) { display.textContent = '0'; hint.textContent = 'Enter a calculation'; return; }
    try {
      display.textContent = CalculatorEngine.format(CalculatorEngine.evaluate(expression));
      hint.textContent = justCalculated ? 'Result' : 'Live preview';
    } catch { display.textContent = '—'; hint.textContent = 'Complete the expression'; }
  }
  function renderHistory() {
    historyList.replaceChildren();
    if (!history.length) {
      const empty = document.createElement('div'); empty.className = 'empty-history';
      const icon = document.createElement('span'); icon.className = 'history-icon'; icon.textContent = '↗';
      const title = document.createElement('p'); title.textContent = 'Your calculations will appear here.';
      const detail = document.createElement('small'); detail.textContent = 'Complete a calculation to get started.';
      empty.append(icon, title, detail); historyList.append(empty); return;
    }
    history.forEach(item => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'history-item';
      const formula = document.createElement('span'); formula.className = 'history-expression'; formula.textContent = item.expression;
      const result = document.createElement('span'); result.className = 'history-result'; result.textContent = '= ' + item.result;
      button.append(formula, result);
      button.addEventListener('click', () => { expression = String(item.rawResult); justCalculated = true; render(); });
      historyList.append(button);
    });
  }
  function addValue(value) {
    const operator = ['+', '−', '×', '÷'].includes(value);
    if (justCalculated && !operator && value !== '%') expression = '';
    justCalculated = false;
    if (/^\d$/.test(value)) {
      const last = expression.match(/(?:^|[+−×÷(])(-?\d*\.?\d*)$/)?.[1] ?? '';
      if (last === '0') expression = expression.slice(0, -1) + value;
      else expression += value;
    } else if (value === '.') {
      const segment = expression.split(/[+−×÷()%]/).pop();
      if (!segment.includes('.')) expression += segment ? '.' : '0.';
    } else if (operator) {
      if (!expression && value !== '−') return;
      if (/[+−×÷]$/.test(expression)) expression = expression.slice(0, -1) + value;
      else expression += value;
    } else if (value === '%' && /[0-9)]$/.test(expression)) expression += '%';
    else if (value === '(' && (!expression || /[+−×÷(]$/.test(expression))) expression += '(';
    else if (value === ')') {
      const opens = (expression.match(/\(/g) || []).length, closes = (expression.match(/\)/g) || []).length;
      if (opens > closes && /[0-9)%]$/.test(expression)) expression += ')';
    }
    render();
  }
  function calculate() {
    if (!expression) return;
    try {
      const raw = CalculatorEngine.evaluate(expression), result = CalculatorEngine.format(raw);
      history.unshift({ expression, result, rawResult: raw }); history = history.slice(0, 8);
      saveHistory(); renderHistory(); expression = String(raw); justCalculated = true; render();
    } catch (error) {
      hint.textContent = error.message === 'Cannot divide by zero' ? error.message : 'Check your expression';
      display.textContent = 'Error';
    }
  }
  function backspace() {
    if (justCalculated) { expression = ''; justCalculated = false; }
    else expression = expression.slice(0, -1);
    render();
  }
  function toggleSign() {
    if (!expression) { expression = '-'; justCalculated = false; render(); return; }
    if (justCalculated) { expression = String(-CalculatorEngine.evaluate(expression)); justCalculated = false; render(); return; }
    const match = expression.match(/(-?\d*\.?\d+)%?$/);
    if (!match) return;
    const current = match[0], next = current.startsWith('-') ? current.slice(1) : '-' + current;
    expression = expression.slice(0, match.index) + next;
    render();
  }
  keypad.addEventListener('click', event => {
    const button = event.target.closest('button'); if (!button) return;
    if (button.dataset.action === 'clear') { expression = ''; justCalculated = false; render(); }
    else if (button.dataset.action === 'equals') calculate();
    else if (button.dataset.action === 'sign') toggleSign();
    else if (button.dataset.value) addValue(button.dataset.value);
  });
  $('#clearHistory').addEventListener('click', () => { history = []; saveHistory(); renderHistory(); });
  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key;
    if (/^\d$/.test(key)) addValue(key);
    else if (key === '.') addValue('.');
    else if (['+', '-', '*', '/', '%'].includes(key)) addValue(({ '-': '−', '*': '×', '/': '÷' })[key] || key);
    else if (key === 'Enter' || key === '=') { event.preventDefault(); calculate(); }
    else if (key === 'Backspace') { event.preventDefault(); backspace(); }
    else if (key === 'Escape' || key === 'Delete') { expression = ''; justCalculated = false; render(); }
    else if (key === '(' || key === ')') addValue(key);
  });
  const themeToggle = $('#themeToggle');
  try { if (localStorage.getItem(THEME_KEY) === 'light') document.body.classList.add('light-theme'); } catch {}
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    try { localStorage.setItem(THEME_KEY, document.body.classList.contains('light-theme') ? 'light' : 'dark'); } catch {}
  });
  $('#year').textContent = new Date().getFullYear();
  render(); renderHistory();
})();