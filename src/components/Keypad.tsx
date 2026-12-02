import { memoryKeys, numericKeys, scientificKeys } from '../lib/keys';
import type { CalcKey } from '../types';

interface KeypadProps {
  onKey: (key: CalcKey) => void;
  secondMode: boolean;
  memoryActive: boolean;
}

function KeyButton({
  calcKey,
  onKey,
  secondMode,
}: {
  calcKey: CalcKey;
  onKey: (key: CalcKey) => void;
  secondMode: boolean;
}) {
  const showAlt = secondMode && Boolean(calcKey.altLabel);
  const label = showAlt ? (calcKey.altLabel as string) : calcKey.label;
  const kind = calcKey.kind ?? 'utility';
  const classes = ['key', `key--${kind}`];
  if (calcKey.wide) classes.push('key--wide');
  if (calcKey.action === 'second' && secondMode) classes.push('key--active');

  return (
    <button
      type="button"
      className={classes.join(' ')}
      onClick={() => onKey(calcKey)}
      aria-label={calcKey.ariaLabel ?? label}
      data-key={calcKey.id}
    >
      {label}
    </button>
  );
}

export default function Keypad({ onKey, secondMode, memoryActive }: KeypadProps) {
  return (
    <div className="keypad">
      <section className="pad pad--scientific" aria-label="Scientific functions">
        {scientificKeys.map((calcKey) => (
          <KeyButton key={calcKey.id} calcKey={calcKey} onKey={onKey} secondMode={secondMode} />
        ))}
      </section>

      <section className="pad pad--numeric" aria-label="Numbers and operations">
        <div className="memory-strip">
          {memoryKeys.map((calcKey) => (
            <button
              key={calcKey.id}
              type="button"
              className={`key key--memory ${memoryActive && calcKey.id === 'mr' ? 'key--armed' : ''}`}
              onClick={() => onKey(calcKey)}
              aria-label={calcKey.ariaLabel}
              data-key={calcKey.id}
            >
              {calcKey.label}
            </button>
          ))}
        </div>

        <div className="numeric-grid">
          {numericKeys.map((calcKey) => (
            <KeyButton key={calcKey.id} calcKey={calcKey} onKey={onKey} secondMode={false} />
          ))}
        </div>
      </section>
    </div>
  );
}
