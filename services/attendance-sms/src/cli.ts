// Admin commands. Usage: npm run cli -- <command> [args]
import { readFileSync } from 'node:fs';
import { assertRequired, loadConfig } from './config.ts';
import { HctClient } from './hct/client.ts';
import { extractAttendanceEvents, GRANTED_MSG_TYPES } from './hct/events.ts';
import { setLogLevel } from './log.ts';
import { Processor } from './processor.ts';
import { createGateway } from './sms/index.ts';
import { DryRunSmsProvider, type SmsProvider } from './sms/provider.ts';
import { normalizePhone, toGsm7 } from './sms/text.ts';
import { Store } from './store.ts';

const HELP = `
Commands:
  hct:check                     Check HCT_BASE_URL, HCT_APP_KEY and HCT_SECRET_KEY with a real API call
  devices [search]              List HCT devices with serial numbers and online status
  subscribe                     Subscribe to "access granted" authentication messages
  unsubscribe                   Cancel the message subscription
  webhook:save <https-url>      Register the webhook (HCT will call GET <url> to verify first; the service must be running)
  webhook:query                 Show the current webhook configuration
  webhook:delete                Remove the webhook configuration (go back to polling - see the README warning)
  person <personId>             Show a person's details from HCT (to check the phone number)
  sms:test <phone> [message]    Send a real test SMS through SMS_PROVIDER (ignores SMS_DRY_RUN)
  sms:balance                   Show the SMS gateway balance (if the adapter supports it)
  sms:dlr <messageId>           Show the delivery report for a message (if the adapter supports it)
  simulate <payload.json>       Feed a saved webhook/poll payload through the processor (uses SMS_DRY_RUN)
  status                        Show inbox counts and the 20 most recent events
`;

const cfg = loadConfig();
setLogLevel('warn');
const [cmd, ...args] = process.argv.slice(2);
const print = (x: unknown) => console.log(typeof x === 'string' ? x : JSON.stringify(x, null, 2));

function hct(): HctClient {
  assertRequired(cfg, { hct: true });
  return new HctClient({ baseUrl: cfg.hct.baseUrl, appKey: cfg.hct.appKey, secretKey: cfg.hct.secretKey });
}
function gateway(): SmsProvider {
  return createGateway(cfg);
}

async function main(): Promise<void> {
  switch (cmd) {
    case 'hct:check': {
      const info = await hct().call('/api/hccgw/platform/v1/systemproperties', undefined, 'GET');
      return print({ ok: true, baseUrl: cfg.hct.baseUrl, systemProperties: info });
    }
    case 'devices': {
      type Device = { name?: string; serialNo?: string; type?: string; category?: string; onlineStatus?: number };
      const rows: Device[] = [];
      const client = hct();
      for (let pageIndex = 1; ; pageIndex++) {
        const body: Record<string, unknown> = { pageIndex, pageSize: 200 };
        if (args[0]) body.filter = { matchKey: args[0] };
        const page = (await client.call('/api/hccgw/resource/v1/devices/get', body)) as { device?: Device[]; totalCount?: number } | null;
        const list = page?.device ?? [];
        rows.push(...list);
        if (list.length < 200 || rows.length >= (page?.totalCount ?? 0)) break;
      }
      if (!rows.length) return print('No devices found.');
      console.table(rows.map(d => ({ serialNo: d.serialNo, name: d.name, model: d.type, category: d.category, online: d.onlineStatus === 1 ? 'yes' : 'no' })));
      return print('Use serialNo in DEVICE_DIRECTIONS and SITE_NAMES, e.g. DEVICE_DIRECTIONS=FZ8954256:IN');
    }
    case 'subscribe':
      await hct().call('/api/hccgw/rawmsg/v1/mq/subscribe', { subscribeType: 1, msgType: GRANTED_MSG_TYPES });
      return print(`Subscribed to ${GRANTED_MSG_TYPES.length} message types.`);
    case 'unsubscribe':
      await hct().call('/api/hccgw/rawmsg/v1/mq/subscribe', { subscribeType: 0, msgType: GRANTED_MSG_TYPES });
      return print('Unsubscribed.');
    case 'webhook:save': {
      const url = args[0];
      if (!url?.startsWith('https://')) throw new Error('Usage: webhook:save https://your-host/hct');
      assertRequired(cfg, { hct: true, webhook: true });
      await hct().call('/api/hccgw/webhook/v1/config/save', { callbackUrl: url, retryTimes: 5, retryDelay: 2000, signSecret: cfg.webhook.secret });
      return print('Webhook saved. Now run "subscribe" if you have not already.');
    }
    case 'webhook:query':
      return print(await hct().call('/api/hccgw/webhook/v1/config/query', {}));
    case 'webhook:delete':
      await hct().call('/api/hccgw/webhook/v1/config/delete', {});
      return print('Webhook deleted.');
    case 'person':
      if (!args[0]) throw new Error('Usage: person <personId>');
      return print(await hct().call('/api/hccgw/person/v1/persons/get', { personId: args[0] }));
    case 'sms:test': {
      const to = normalizePhone(args[0], cfg.defaultCountryCode);
      if (!to) throw new Error('Usage: sms:test <phone> [message]');
      const text = toGsm7(args.slice(1).join(' ') || 'Test message from HCT attendance SMS.');
      const g = gateway();
      return print({ provider: g.name, to, ...(await g.send(to, text)) });
    }
    case 'sms:balance': {
      const g = gateway();
      if (!g.getBalance) throw new Error(`The ${g.name} adapter doesn't support balance checks. Use your gateway's dashboard.`);
      return print(await g.getBalance());
    }
    case 'sms:dlr': {
      if (!args[0]) throw new Error('Usage: sms:dlr <messageId>');
      const g = gateway();
      if (!g.getDeliveryReport) throw new Error(`The ${g.name} adapter doesn't support delivery reports. Use your gateway's dashboard.`);
      return print(await g.getDeliveryReport(args[0]));
    }
    case 'simulate': {
      if (!args[0]) throw new Error('Usage: simulate <payload.json>');
      const payload = JSON.parse(readFileSync(args[0], 'utf8'));
      const store = new Store(':memory:');
      const sms = new DryRunSmsProvider();
      const live = cfg.hct.appKey ? hct() : null; // phone lookups only if HCT is configured
      // Replay with the clock set just after the latest event, so age-based rules behave as they would live.
      const events = extractAttendanceEvents(payload);
      const clock = Math.max(...events.map(e => e.occurredAt), 0) + 5_000;
      store.enqueue(events, clock);
      setLogLevel('info');
      await new Processor({ cfg, store, hct: live, sms, now: () => clock }).drain();
      return print({ events: events.length, wouldSend: sms.sent, log: store.recent() });
    }
    case 'status': {
      const store = new Store(cfg.dbPath);
      return print({ counts: store.statusCounts(), recent: store.recent() });
    }
    default:
      print(HELP);
  }
}

main().catch(err => {
  console.error(`Error: ${(err as Error).message}`);
  const code = (err as { code?: string }).code;
  if (code) console.error(`Look up ${code} in docs/reference/error-codes.md, or see docs/troubleshooting.md.`);
  process.exitCode = 1;
});
