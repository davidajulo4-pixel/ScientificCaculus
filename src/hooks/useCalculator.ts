import { useCallback, useEffect, useMemo, useState } from 'react';
import { evaluate, formatNumber } from '../../shared/engine.js';
import { evaluateRemote } from '../lib/api';
import type { AngleMode, CalcKey, HistoryEntry } from '../types';

const HISTORY_KEY = 'scientific-calculus:history';
const SETTINGS_KEY = 'scientific-calculus:settings';
const HISTORY_LIMIT = 40;
const OPERATOR_START = /^[+\-*/^!%]/;

function readHistory(): HistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is HistoryEntry =>
          Boolean(
            entry &&
              typeof entry === 'object' &&
              typeof (entry as HistoryEntry).expression === 'string' &&
              typeof (entry as HistoryEntry).result === 'string',
          ),
      )
      .slice(0, HISTORY_LIMIT);
  } catch {
    return [];
  }
}

function readSettings(): { angleMode: AngleMode; memory: number } {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { angleMode: 'deg', memory: 0 };
    const parsed = JSON.parse(raw) as { angleMode?: string; memory?: number };
    return {
      angleMode: parsed.angleMode === 'rad' ? 'rad' : 'deg',
      memory: typeof parsed.memory === 'number' && Number.isFinite(parsed.memory) ? parsed.memory : 0,
    };
  } catch {
    return { angleMode: 'deg', memory: 0 };
  }
}

export function useCalculator() {
  const initial = useMemo(readSettings, []);
  const [expression, setExpression] = useState('');
  const [angleMode, setAngleMode] = useState<AngleMode>(initial.angleMode);
  const [memory, setMemory] = useState(initial.memory);
  const [history, setHistory] = useState<HistoryEntry[]>(readHistory);
  const [error, setError] = useState<string | null>(null);
  const [secondMode, setSecondMode] = useState(false);
  const [answer, setAnswer] = useState(0);
  const [resultText, setResultText] = useState<string | null>(null);
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      /* storage can be unavailable in private mode */
    }
  }, [history]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify({ angleMode, memory }));
    } catch {
      /* ignore */
    }
  }, [angleMode, memory]);

  const preview = useMemo(() => {
    const trimmed = expression.trim();
    if (!trimmed) return null;
    const result = evaluate(trimmed, { angleMode, ans: answer });
    return result.ok ? result.formatted : null;
  }, [expression, angleMode, answer]);

  const insert = useCallback(
    (text: string) => {
      setError(null);
      setExpression((previous) => {
        if (justEvaluated) {
          return OPERATOR_START.test(text) ? `${resultText ?? formatNumber(answer)}${text}` : text;
        }
        return previous + text;
      });
      if (justEvaluated) {
        setJustEvaluated(false);
        setResultText(null);
      }
    },
    [justEvaluated, resultText, answer],
  );

  const clearAll = useCallback(() => {
    setExpression('');
    setResultText(null);
    setError(null);
    setJustEvaluated(false);
  }, []);

  const deleteLast = useCallback(() => {
    setError(null);
    if (justEvaluated) {
      setJustEvaluated(false);
      setResultText(null);
      setExpression('');
      return;
    }
    setExpression((previous) => previous.slice(0, -1));
  }, [justEvaluated]);

  const equals = useCallback(async () => {
    const trimmed = expression.trim();
    if (!trimmed || isBusy) return;

    setIsBusy(true);
    setError(null);

    let outcome;
    try {
      outcome = await evaluateRemote(trimmed, angleMode, answer);
    } catch {
      const local = evaluate(trimmed, { angleMode, ans: answer });
      outcome = local.ok
        ? { ok: true, value: local.value, formatted: local.formatted }
        : { ok: false, error: local.error };
    }
    setIsBusy(false);

    if (!outcome.ok) {
      setError(outcome.error ?? 'Unable to evaluate that expression');
      setResultText(null);
      setJustEvaluated(false);
      return;
    }

    const formatted = outcome.formatted ?? formatNumber(outcome.value ?? 0);
    const numeric = typeof outcome.value === 'number' ? outcome.value : Number(formatted);

    setResultText(formatted);
    setAnswer(Number.isFinite(numeric) ? numeric : 0);
    setJustEvaluated(true);
    setHistory((previous) =>
      [
        {
          id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
          expression: trimmed,
          result: formatted,
          angleMode,
          at: Date.now(),
        },
        ...previous,
      ].slice(0, HISTORY_LIMIT),
    );
  }, [expression, angleMode, answer, isBusy]);

  const currentValue = useCallback(() => {
    if (justEvaluated && resultText) {
      const parsed = Number(resultText);
      if (Number.isFinite(parsed)) return parsed;
    }
    const result = evaluate(expression, { angleMode, ans: answer });
    return result.ok ? result.value : 0;
  }, [justEvaluated, resultText, expression, angleMode, answer]);

  const pressKey = useCallback(
    (key: CalcKey) => {
      switch (key.action) {
        case 'clear':
          clearAll();
          return;
        case 'delete':
          deleteLast();
          return;
        case 'equals':
          void equals();
          return;
        case 'second':
          setSecondMode((value) => !value);
          return;
        case 'memory-clear':
          setMemory(0);
          return;
        case 'memory-recall':
          insert(formatNumber(memory));
          return;
        case 'memory-add':
          setMemory((value) => value + currentValue());
          return;
        case 'memory-subtract':
          setMemory((value) => value - currentValue());
          return;
        default:
          break;
      }

      const text = secondMode && key.altInsert ? key.altInsert : key.insert;
      if (text) insert(text);
      if (secondMode) setSecondMode(false);
    },
    [clearAll, deleteLast, equals, insert, memory, currentValue, secondMode],
  );

  const changeAngleMode = useCallback((mode: AngleMode) => {
    setAngleMode(mode);
    setError(null);
  }, []);

  const useHistoryEntry = useCallback((entry: HistoryEntry) => {
    setExpression(entry.expression);
    setResultText(null);
    setError(null);
    setJustEvaluated(false);
  }, []);

  const clearHistory = useCallback(() => setHistory([]), []);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const key = event.key;
      if (/^[0-9]$/.test(key)) {
        insert(key);
      } else if (key === '.' || key === ',') {
        insert('.');
      } else if (key === '+') {
        insert('+');
      } else if (key === '-') {
        insert('-');
      } else if (key === '*' || key.toLowerCase() === 'x') {
        insert('*');
      } else if (key === '/') {
        insert('/');
      } else if (key === '^') {
        insert('^');
      } else if (key === '!') {
        insert('!');
      } else if (key === '%') {
        insert('%');
      } else if (key === '(') {
        insert('(');
      } else if (key === ')') {
        insert(')');
      } else if (key === 'Enter' || key === '=') {
        void equals();
      } else if (key === 'Backspace') {
        deleteLast();
      } else if (key === 'Escape') {
        clearAll();
      } else if (key.toLowerCase() === 'p') {
        insert('pi');
      } else if (key.toLowerCase() === 'e') {
        insert('e');
      } else {
        return;
      }

      event.preventDefault();
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [insert, equals, deleteLast, clearAll]);

  return {
    expression,
    resultText,
    preview,
    error,
    angleMode,
    changeAngleMode,
    memory,
    history,
    clearHistory,
    useHistoryEntry,
    secondMode,
    pressKey,
    isBusy,
    justEvaluated,
  };
}

export type CalculatorState = ReturnType<typeof useCalculator>;
