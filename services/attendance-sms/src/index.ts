// Entry point: intake (webhook or poll) -> SQLite inbox -> worker -> Celcom SMS.
import { assertRequired, loadConfig } from './config.ts';
import { HctClient } from './hct/client.ts';
import { runPoller } from './hct/poller.ts';
import { log, setLogLevel } from './log.ts';
import { Processor } from './processor.ts';
import { createWebhookServer } from './server.ts';
import { CelcomSmsProvider } from './sms/celcom.ts';
import { DryRunSmsProvider, type SmsProvider } from './sms/provider.ts';
import { Store } from './store.ts';

const cfg = loadConfig();
setLogLevel(cfg.logLevel);
assertRequired(cfg, { hct: true, webhook: cfg.hct.delivery === 'webhook', celcom: true });

const store = new Store(cfg.dbPath);
const hct = new HctClient({ baseUrl: cfg.hct.baseUrl, appKey: cfg.hct.appKey, secretKey: cfg.hct.secretKey });
const sms: SmsProvider = cfg.smsDryRun
  ? new DryRunSmsProvider()
  : new CelcomSmsProvider({ apiKey: cfg.celcom.apiKey, partnerId: cfg.celcom.partnerId, shortcode: cfg.celcom.shortcode, baseUrl: cfg.celcom.baseUrl });
const processor = new Processor({ cfg, store, hct, sms });

// ---- worker: drains the inbox when woken, and every few seconds for retries ----
let draining = false;
let again = false;
async function wake(): Promise<void> {
  if (draining) { again = true; return; }
  draining = true;
  try {
    do { again = false; await processor.drain(); } while (again);
  } catch (err) {
    log.error('worker error', { error: (err as Error).message });
  } finally {
    draining = false;
  }
}
const timer = setInterval(wake, 5000);

// ---- intake ----
const abort = new AbortController();
let server: ReturnType<typeof createWebhookServer> | null = null;

if (cfg.hct.delivery === 'webhook') {
  server = createWebhookServer({ path: cfg.webhook.path, secret: cfg.webhook.secret, store, onEvents: () => void wake() });
  server.listen(cfg.webhook.port, () => log.info('webhook server listening', { port: cfg.webhook.port, path: cfg.webhook.path }));
} else {
  runPoller({ hct, store, signal: abort.signal, onEvents: () => void wake() }).catch(err => {
    log.error('poller stopped', { error: (err as Error).message });
    process.exitCode = 1;
  });
}

log.info('attendance-sms started', { delivery: cfg.hct.delivery, sms: sms.name, dryRun: cfg.smsDryRun, timeZone: cfg.siteTimeZone });
void wake();

function shutdown(sig: string): void {
  log.info('shutting down', { sig });
  abort.abort();
  clearInterval(timer);
  server?.close();
  setTimeout(() => { store.close(); process.exit(0); }, 1000).unref();
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
