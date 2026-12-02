import Display from './components/Display';
import HistoryPanel from './components/HistoryPanel';
import Keypad from './components/Keypad';
import { useCalculator } from './hooks/useCalculator';

export default function App() {
  const calculator = useCalculator();

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            ∑
          </span>
          <div>
            <h1>Scientific Calculus</h1>
            <p>Advanced scientific calculator</p>
          </div>
        </div>

        <div className="angle-toggle" role="group" aria-label="Angle unit">
          <button
            type="button"
            className={calculator.angleMode === 'deg' ? 'active' : ''}
            aria-pressed={calculator.angleMode === 'deg'}
            onClick={() => calculator.changeAngleMode('deg')}
          >
            DEG
          </button>
          <button
            type="button"
            className={calculator.angleMode === 'rad' ? 'active' : ''}
            aria-pressed={calculator.angleMode === 'rad'}
            onClick={() => calculator.changeAngleMode('rad')}
          >
            RAD
          </button>
        </div>
      </header>

      <main className="layout">
        <section className="calculator" aria-label="Calculator">
          <Display
            expression={calculator.expression}
            resultText={calculator.resultText}
            preview={calculator.preview}
            error={calculator.error}
            angleMode={calculator.angleMode}
            memory={calculator.memory}
            isBusy={calculator.isBusy}
            justEvaluated={calculator.justEvaluated}
          />
          <Keypad
            onKey={calculator.pressKey}
            secondMode={calculator.secondMode}
            memoryActive={calculator.memory !== 0}
          />
        </section>

        <HistoryPanel
          history={calculator.history}
          onSelect={calculator.useHistoryEntry}
          onClear={calculator.clearHistory}
        />
      </main>

      <footer className="app-footer">
        <span>
          Keyboard: digits, <span className="mono">+ − * / ^ ! % ( )</span>, <span className="mono">Enter</span> to
          evaluate, <span className="mono">Esc</span> to clear.
        </span>
        <span className="mono">sin · cos · tan · ln · log · √ · xʸ · n!</span>
      </footer>
    </div>
  );
}
