import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { evaluate } from '../shared/engine.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(here, '..', 'dist');
const port = Number(process.env.PORT) || 3000;
const host = '0.0.0.0';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '16kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'scientific-calculus', engine: 'shared/engine.js' });
});

app.post('/api/evaluate', (req, res) => {
  const body = req.body ?? {};
  const expression = typeof body.expression === 'string' ? body.expression.trim() : '';

  if (!expression) {
    return res.status(400).json({ ok: false, error: 'Provide an expression to evaluate.' });
  }
  if (expression.length > 240) {
    return res.status(400).json({ ok: false, error: 'Expression is too long (240 characters max).' });
  }

  const angleMode = body.angleMode === 'deg' ? 'deg' : 'rad';
  const ans = Number.isFinite(body.ans) ? Number(body.ans) : 0;
  const result = evaluate(expression, { angleMode, ans });

  if (!result.ok) {
    return res.status(422).json(result);
  }

  return res.json({ ...result, angleMode, source: 'server-engine' });
});

app.use(express.static(distDir, { index: false, maxAge: '1h' }));

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(distDir, 'index.html'), (error) => {
    if (error) next(error);
  });
});

app.use('/api', (_req, res) => {
  res.status(404).json({ ok: false, error: 'Unknown API route.' });
});

const server = app.listen(port, host, () => {
  console.log(`Scientific Calculus listening on http://${host}:${port}`);
});

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
  });
}
