export type AngleMode = 'deg' | 'rad';

export type CalcAction =
  | 'clear'
  | 'delete'
  | 'equals'
  | 'second'
  | 'memory-clear'
  | 'memory-recall'
  | 'memory-add'
  | 'memory-subtract';

export type KeyKind = 'digit' | 'operator' | 'function' | 'utility' | 'equals' | 'memory';

export interface CalcKey {
  id: string;
  label: string;
  insert?: string;
  action?: CalcAction;
  kind?: KeyKind;
  altLabel?: string;
  altInsert?: string;
  wide?: boolean;
  ariaLabel?: string;
}

export interface HistoryEntry {
  id: string;
  expression: string;
  result: string;
  angleMode: AngleMode;
  at: number;
}

export interface EvaluateOutcome {
  ok: boolean;
  value?: number;
  formatted?: string;
  error?: string;
}
