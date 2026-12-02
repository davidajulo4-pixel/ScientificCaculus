import { formatNumber } from '../../shared/engine.js';
import type { AngleMode } from '../types';

interface DisplayProps {
  expression: string;
  resultText: string | null;
  preview: string | null;
  error: string | null;
  angleMode: AngleMode;
  memory: number;
  isBusy: boolean;
  justEvaluated: boolean;
}

function sizeClass(text: string): string {
  if (text.length > 26) return 'display-value--xs';
  if (text.length > 18) return 'display-value--sm';
  if (text.length > 12) return 'display-value--md';
  return '';
}

export default function Display({
  expression,
  resultText,
  preview,
  error,
  angleMode,
  memory,
  isBusy,
  justEvaluated,
}: DisplayProps) {
  const primary = justEvaluated && resultText ? resultText : expression || '0';
  const secondary = error
    ? null
    : justEvaluated
      ? expression
      : preview
        ? `= ${preview}`
        : '';

  return (
    <div className="display">
      <div className="display-badges">
        <span className="badge">{angleMode.toUpperCase()}</span>
        {memory !== 0 && (
          <span className="badge badge--memory" title="Value stored in memory">
            M&nbsp;{formatNumber(memory)}
          </span>
        )}
        {isBusy && <span className="badge badge--busy">…</span>}
      </div>

      <div className={`display-value ${sizeClass(primary)}`} data-testid="display-value" aria-live="polite">
        {primary}
      </div>

      {error ? (
        <p className="display-error" role="alert" data-testid="display-error">
          {error}
        </p>
      ) : (
        <p className="display-hint" data-testid="display-hint">
          {secondary}
        </p>
      )}
    </div>
  );
}
