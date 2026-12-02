import type { HistoryEntry } from '../types';

interface HistoryPanelProps {
  history: HistoryEntry[];
  onSelect: (entry: HistoryEntry) => void;
  onClear: () => void;
}

function formatTime(timestamp: number): string {
  try {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export default function HistoryPanel({ history, onSelect, onClear }: HistoryPanelProps) {
  return (
    <aside className="history" aria-label="Calculation history">
      <header className="history-header">
        <h2>History</h2>
        <button type="button" className="history-clear" onClick={onClear} disabled={history.length === 0}>
          Clear
        </button>
      </header>

      {history.length === 0 ? (
        <p className="history-empty">
          Nothing yet. Press <span className="mono">=</span> and your calculations land here.
        </p>
      ) : (
        <ul className="history-list" data-testid="history-list">
          {history.map((entry) => (
            <li key={entry.id}>
              <button type="button" className="history-item" onClick={() => onSelect(entry)}>
                <span className="history-expression">{entry.expression}</span>
                <span className="history-result">= {entry.result}</span>
                <span className="history-meta">
                  {entry.angleMode.toUpperCase()} · {formatTime(entry.at)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
