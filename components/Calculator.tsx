'use client';

import { useEffect, useMemo, useState } from 'react';

type Operator = '+' | '-' | '*' | '/';

const operatorLabels: Record<Operator, string> = {
  '+': '+',
  '-': '−',
  '*': '×',
  '/': '÷',
};

const formatResult = (value: number): string => {
  if (!Number.isFinite(value)) return 'Error';
  if (Number.isInteger(value)) return `${value}`;

  return parseFloat(value.toFixed(10)).toString();
};

const evaluate = (left: number, right: number, operator: Operator): string => {
  switch (operator) {
    case '+':
      return formatResult(left + right);
    case '-':
      return formatResult(left - right);
    case '*':
      return formatResult(left * right);
    case '/':
      if (right === 0) return 'Error: divide by zero';
      return formatResult(left / right);
    default:
      return 'Error';
  }
};

export default function Calculator() {
  const [display, setDisplay] = useState('0');
  const [firstValue, setFirstValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operator | null>(null);
  const [waitingForSecond, setWaitingForSecond] = useState(false);

  const hasError = useMemo(() => display.startsWith('Error'), [display]);

  const inputDigit = (digit: string) => {
    if (hasError) {
      setDisplay(digit);
      return;
    }

    if (waitingForSecond) {
      setDisplay(digit);
      setWaitingForSecond(false);
      return;
    }

    setDisplay((prev) => (prev === '0' ? digit : prev + digit));
  };

  const inputDecimal = () => {
    if (hasError) {
      setDisplay('0.');
      return;
    }

    if (waitingForSecond) {
      setDisplay('0.');
      setWaitingForSecond(false);
      return;
    }

    if (!display.includes('.')) {
      setDisplay((prev) => `${prev}.`);
    }
  };

  const clearAll = () => {
    setDisplay('0');
    setFirstValue(null);
    setOperator(null);
    setWaitingForSecond(false);
  };

  const backspace = () => {
    if (hasError || waitingForSecond) return;
    setDisplay((prev) => (prev.length <= 1 ? '0' : prev.slice(0, -1)));
  };

  const chooseOperator = (nextOperator: Operator) => {
    if (hasError) return;

    const inputValue = Number(display);

    if (firstValue === null) {
      setFirstValue(inputValue);
    } else if (operator && !waitingForSecond) {
      const result = evaluate(firstValue, inputValue, operator);
      setDisplay(result);
      if (result.startsWith('Error')) {
        setFirstValue(null);
        setOperator(null);
        setWaitingForSecond(false);
        return;
      }
      setFirstValue(Number(result));
    }

    setWaitingForSecond(true);
    setOperator(nextOperator);
  };

  const handleEquals = () => {
    if (hasError || operator === null || firstValue === null || waitingForSecond) return;

    const result = evaluate(firstValue, Number(display), operator);
    setDisplay(result);

    if (result.startsWith('Error')) {
      setFirstValue(null);
      setOperator(null);
      setWaitingForSecond(false);
      return;
    }

    setFirstValue(null);
    setOperator(null);
    setWaitingForSecond(false);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const { key } = event;

      if (/^[0-9]$/.test(key)) {
        event.preventDefault();
        inputDigit(key);
        return;
      }

      if (key === '.') {
        event.preventDefault();
        inputDecimal();
        return;
      }

      if (key === 'Enter' || key === '=') {
        event.preventDefault();
        handleEquals();
        return;
      }

      if (key === 'Backspace') {
        event.preventDefault();
        backspace();
        return;
      }

      if (key === 'Escape' || key.toLowerCase() === 'c') {
        event.preventDefault();
        clearAll();
        return;
      }

      if (['+', '-', '*', '/'].includes(key)) {
        event.preventDefault();
        chooseOperator(key as Operator);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const buttonBase =
    'rounded-2xl py-3 text-xl font-semibold transition active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300';

  return (
    <div className="w-full max-w-sm rounded-3xl border border-slate-700/70 bg-slate-900/80 p-4 shadow-2xl backdrop-blur">
      <div className="mb-4 rounded-2xl bg-slate-800 p-4 text-right">
        <p className="min-h-12 break-all text-3xl font-bold tracking-wide sm:text-4xl">{display}</p>
        <p className="mt-1 min-h-6 text-xs text-slate-400">
          {firstValue !== null && operator ? `${firstValue} ${operatorLabels[operator]}` : ' '}
        </p>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <button onClick={clearAll} className={`${buttonBase} col-span-2 bg-rose-500/90 hover:bg-rose-400`}>
          Clear
        </button>
        <button onClick={backspace} className={`${buttonBase} bg-amber-500/90 hover:bg-amber-400`}>
          ⌫
        </button>
        <button onClick={() => chooseOperator('/')} className={`${buttonBase} bg-sky-600/90 hover:bg-sky-500`}>
          ÷
        </button>

        {[7, 8, 9].map((num) => (
          <button key={num} onClick={() => inputDigit(`${num}`)} className={`${buttonBase} bg-slate-700 hover:bg-slate-600`}>
            {num}
          </button>
        ))}
        <button onClick={() => chooseOperator('*')} className={`${buttonBase} bg-sky-600/90 hover:bg-sky-500`}>
          ×
        </button>

        {[4, 5, 6].map((num) => (
          <button key={num} onClick={() => inputDigit(`${num}`)} className={`${buttonBase} bg-slate-700 hover:bg-slate-600`}>
            {num}
          </button>
        ))}
        <button onClick={() => chooseOperator('-')} className={`${buttonBase} bg-sky-600/90 hover:bg-sky-500`}>
          −
        </button>

        {[1, 2, 3].map((num) => (
          <button key={num} onClick={() => inputDigit(`${num}`)} className={`${buttonBase} bg-slate-700 hover:bg-slate-600`}>
            {num}
          </button>
        ))}
        <button onClick={() => chooseOperator('+')} className={`${buttonBase} bg-sky-600/90 hover:bg-sky-500`}>
          +
        </button>

        <button onClick={() => inputDigit('0')} className={`${buttonBase} col-span-2 bg-slate-700 hover:bg-slate-600`}>
          0
        </button>
        <button onClick={inputDecimal} className={`${buttonBase} bg-slate-700 hover:bg-slate-600`}>
          .
        </button>
        <button onClick={handleEquals} className={`${buttonBase} bg-emerald-500/90 hover:bg-emerald-400`}>
          =
        </button>
      </div>
    </div>
  );
}
