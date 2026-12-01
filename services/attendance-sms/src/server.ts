// HTTP server: HCT webhook (GET verification + POST event batches) and a health endpoint.
// Events are only stored here; the worker sends SMS asynchronously so HCT gets its 2xx well within 5 s.
import { createServer, type IncomingMessage, type Server } from 'node:http';
import { extractAttendanceEvents } from './hct/events.ts';
import { isFresh, signHook, verifyHook } from './hct/signature.ts';
import { log } from './log.ts';
import type { Store } from './store.ts';

const MAX_BODY = 5 * 1024 * 1024;
const MAX_SKEW_MS = 60_000;
const SEEN_BATCH_TTL_MS = 10 * 60_000;

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(new Error('body too large'));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

export function createWebhookServer(opts: { path: string; secret: string; store: Store; onEvents?: () => void }): Server {
  const seenBatches = new Map<string, number>(); // replay protection for signed (ts, batchId) pairs

  return createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const send = (code: number, body = '', headers: Record<string, string> = {}) => {
      res.writeHead(code, { 'Content-Type': 'text/plain', ...headers });
      res.end(body);
    };

    if (url.pathname === '/healthz') return send(200, JSON.stringify({ ok: true, inbox: opts.store.statusCounts() }), { 'Content-Type': 'application/json' });
    if (url.pathname !== opts.path) return send(404);

    const batchId = String(req.headers['x-hook-batch-id'] ?? '');
    const ts = String(req.headers['x-hook-timestamp'] ?? '');

    // 1) URL verification when you call webhook/v1/config/save
    if (req.method === 'GET') {
      if (!batchId || !ts) return send(400, 'missing X-Hook headers');
      log.info('webhook verification request', { batchId });
      return send(200, 'ok', { 'X-Hook-Signature': signHook(opts.secret, ts, batchId) });
    }

    // 2) Event delivery
    if (req.method !== 'POST') return send(405);
    const sig = String(req.headers['x-hook-signature'] ?? '');
    if (!isFresh(ts, MAX_SKEW_MS) || !verifyHook(opts.secret, ts, batchId, sig)) {
      log.warn('webhook rejected: bad signature or timestamp', { batchId });
      return send(401);
    }

    let body: { batchId?: string };
    try {
      body = JSON.parse(await readBody(req));
    } catch (err) {
      return send(400, (err as Error).message);
    }
    if (body?.batchId && body.batchId !== batchId) return send(401, 'batchId mismatch');

    const now = Date.now();
    for (const [k, t] of seenBatches) if (now - t > SEEN_BATCH_TTL_MS) seenBatches.delete(k);
    const replayKey = `${ts}.${batchId}`;
    if (seenBatches.has(replayKey)) return send(200, 'duplicate');
    seenBatches.set(replayKey, now);

    try {
      const events = extractAttendanceEvents(body);
      const added = opts.store.enqueue(events);
      log.info('webhook batch stored', { batchId, events: events.length, new: added });
      send(200, 'ok');
      if (added) opts.onEvents?.();
    } catch (err) {
      log.error('failed to store webhook batch', { batchId, error: (err as Error).message });
      send(500); // non-2xx -> HCT retries
    }
  });
}
