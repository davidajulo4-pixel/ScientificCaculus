import type { CalcKey } from '../types';

export const scientificKeys: CalcKey[] = [
  { id: 'sin', label: 'sin', insert: 'sin(', altLabel: 'sin⁻¹', altInsert: 'asin(', kind: 'function', ariaLabel: 'sine' },
  { id: 'cos', label: 'cos', insert: 'cos(', altLabel: 'cos⁻¹', altInsert: 'acos(', kind: 'function', ariaLabel: 'cosine' },
  { id: 'tan', label: 'tan', insert: 'tan(', altLabel: 'tan⁻¹', altInsert: 'atan(', kind: 'function', ariaLabel: 'tangent' },
  { id: 'second', label: '2nd', action: 'second', kind: 'utility', ariaLabel: 'second function' },

  { id: 'ln', label: 'ln', insert: 'ln(', altLabel: 'eˣ', altInsert: 'exp(', kind: 'function', ariaLabel: 'natural logarithm' },
  { id: 'log', label: 'log', insert: 'log(', altLabel: '10ˣ', altInsert: '10^(', kind: 'function', ariaLabel: 'logarithm base 10' },
  { id: 'sqrt', label: '√', insert: 'sqrt(', altLabel: '∛', altInsert: 'cbrt(', kind: 'function', ariaLabel: 'square root' },
  { id: 'power', label: 'xʸ', insert: '^', kind: 'operator', ariaLabel: 'power' },

  { id: 'square', label: 'x²', insert: '^2', kind: 'operator', ariaLabel: 'square' },
  { id: 'cube', label: 'x³', insert: '^3', kind: 'operator', ariaLabel: 'cube' },
  { id: 'reciprocal', label: '1/x', insert: '1/(', altLabel: 'sinh', altInsert: 'sinh(', kind: 'function', ariaLabel: 'reciprocal' },
  { id: 'factorial', label: 'n!', insert: '!', kind: 'operator', ariaLabel: 'factorial' },

  { id: 'pi', label: 'π', insert: 'pi', kind: 'function', ariaLabel: 'pi' },
  { id: 'e', label: 'e', insert: 'e', kind: 'function', ariaLabel: 'Euler number' },
  { id: 'lparen', label: '(', insert: '(', kind: 'operator', ariaLabel: 'open parenthesis' },
  { id: 'rparen', label: ')', insert: ')', kind: 'operator', ariaLabel: 'close parenthesis' },

  { id: 'ans', label: 'Ans', insert: 'ans', kind: 'utility', ariaLabel: 'previous answer' },
  { id: 'abs', label: '|x|', insert: 'abs(', kind: 'function', ariaLabel: 'absolute value' },
  { id: 'log2', label: 'log₂', insert: 'log2(', kind: 'function', ariaLabel: 'logarithm base 2' },
  { id: 'exp', label: 'eˣ', insert: 'exp(', kind: 'function', ariaLabel: 'exponential' },
];

export const numericKeys: CalcKey[] = [
  { id: 'clear', label: 'AC', action: 'clear', kind: 'utility', ariaLabel: 'clear all' },
  { id: 'delete', label: '⌫', action: 'delete', kind: 'utility', ariaLabel: 'delete last character' },
  { id: 'percent', label: '%', insert: '%', kind: 'operator', ariaLabel: 'percent' },
  { id: 'divide', label: '÷', insert: '/', kind: 'operator', ariaLabel: 'divide' },

  { id: '7', label: '7', insert: '7', kind: 'digit' },
  { id: '8', label: '8', insert: '8', kind: 'digit' },
  { id: '9', label: '9', insert: '9', kind: 'digit' },
  { id: 'multiply', label: '×', insert: '*', kind: 'operator', ariaLabel: 'multiply' },

  { id: '4', label: '4', insert: '4', kind: 'digit' },
  { id: '5', label: '5', insert: '5', kind: 'digit' },
  { id: '6', label: '6', insert: '6', kind: 'digit' },
  { id: 'subtract', label: '−', insert: '-', kind: 'operator', ariaLabel: 'subtract' },

  { id: '1', label: '1', insert: '1', kind: 'digit' },
  { id: '2', label: '2', insert: '2', kind: 'digit' },
  { id: '3', label: '3', insert: '3', kind: 'digit' },
  { id: 'add', label: '+', insert: '+', kind: 'operator', ariaLabel: 'add' },

  { id: '0', label: '0', insert: '0', kind: 'digit', wide: true },
  { id: 'decimal', label: '.', insert: '.', kind: 'digit', ariaLabel: 'decimal point' },
  { id: 'equals', label: '=', action: 'equals', kind: 'equals', ariaLabel: 'equals' },
];

export const memoryKeys: CalcKey[] = [
  { id: 'mc', label: 'MC', action: 'memory-clear', kind: 'memory', ariaLabel: 'memory clear' },
  { id: 'mr', label: 'MR', action: 'memory-recall', kind: 'memory', ariaLabel: 'memory recall' },
  { id: 'mplus', label: 'M+', action: 'memory-add', kind: 'memory', ariaLabel: 'memory add' },
  { id: 'mminus', label: 'M−', action: 'memory-subtract', kind: 'memory', ariaLabel: 'memory subtract' },
];

export const allKeys: CalcKey[] = [...scientificKeys, ...numericKeys, ...memoryKeys];
