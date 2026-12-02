import type { AngleMode, EvaluateOutcome } from '../types';

/**
 * Ask the server to evaluate an expression. The server shares the same engine
 * as the client, so the confirmed value always matches the live preview.
 */
export async function evaluateRemote(
  expression: string,
  angleMode: AngleMode,
  ans: number,
): Promise<EvaluateOutcome> {
  const response = await fetch('/api/evaluate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ expression, angleMode, ans }),
  });

  const payload: unknown = await response.json().catch(() => null);
  if (!payload || typeof payload !== 'object') {
    throw new Error('Calculator service returned an unreadable response');
  }

  const data = payload as EvaluateOutcome;
  if (!response.ok && data.ok !== false) {
    throw new Error(`Calculator service failed (${response.status})`);
  }
  return data;
}
