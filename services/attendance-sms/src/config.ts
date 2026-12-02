export type Direction = 'IN' | 'OUT';

export interface Config {
  hct: { baseUrl: string; appKey: string; secretKey: string; delivery: 'webhook' | 'poll' };
  webhook: { port: number; path: string; secret: string };
  /** Which SMS adapter to use: africastalking | celcom | http | twilio. Empty is allowed in dry-run mode. */
  smsProvider: string;
  /** Adapter settings (AT_*, CELCOM_*, SMS_HTTP_*, TWILIO_* variables), read by src/sms/index.ts. */
  smsSettings: Record<string, string>;
  smsDryRun: boolean;
  defaultCountryCode: string;
  siteTimeZone: string;
  cooldownMs: number;
  staleEventMs: number;
  maxSmsDelayMs: number;
  maxSmsPerPersonPerDay: number;
  deviceDirections: Record<string, Direction>;
  fallbackDirection: 'first-swipe-in' | 'none';
  siteNames: Record<string, string>;
  templateIn: string;
  templateOut: string;
  dbPath: string;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
}

type Env = Record<string, string | undefined>;

function str(env: Env, key: string, def = ''): string {
  const v = env[key];
  return v === undefined || v === '' ? def : v.trim();
}
function num(env: Env, key: string, def: number): number {
  const v = Number(str(env, key, String(def)));
  if (!Number.isFinite(v) || v < 0) throw new Error(`${key} must be a non-negative number`);
  return v;
}
function bool(env: Env, key: string, def: boolean): boolean {
  const v = str(env, key, String(def)).toLowerCase();
  return v === 'true' || v === '1' || v === 'yes';
}
/** Parses "A:x,B:y" into { A: "x", B: "y" }. */
export function parseMap(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of raw.split(',')) {
    const i = part.indexOf(':');
    if (i <= 0) continue;
    out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}

export function loadConfig(env: Env = process.env): Config {
  const delivery = str(env, 'HCT_DELIVERY', 'poll');
  if (delivery !== 'webhook' && delivery !== 'poll') throw new Error('HCT_DELIVERY must be "webhook" or "poll"');

  const directions: Record<string, Direction> = {};
  for (const [k, v] of Object.entries(parseMap(str(env, 'DEVICE_DIRECTIONS')))) {
    const d = v.toUpperCase();
    if (d !== 'IN' && d !== 'OUT') throw new Error(`DEVICE_DIRECTIONS: ${k} must map to IN or OUT`);
    directions[k] = d;
  }
  const fallback = str(env, 'FALLBACK_DIRECTION', 'first-swipe-in');
  if (fallback !== 'first-swipe-in' && fallback !== 'none') throw new Error('FALLBACK_DIRECTION must be "first-swipe-in" or "none"');
  const level = str(env, 'LOG_LEVEL', 'info');
  if (!['debug', 'info', 'warn', 'error'].includes(level)) throw new Error('LOG_LEVEL must be debug|info|warn|error');

  return {
    hct: {
      baseUrl: str(env, 'HCT_BASE_URL').replace(/\/+$/, ''),
      appKey: str(env, 'HCT_APP_KEY'),
      secretKey: str(env, 'HCT_SECRET_KEY'),
      delivery,
    },
    webhook: { port: num(env, 'PORT', 8080), path: str(env, 'WEBHOOK_PATH', '/hct'), secret: str(env, 'HCT_WEBHOOK_SECRET') },
    smsProvider: str(env, 'SMS_PROVIDER').toLowerCase(),
    smsSettings: Object.fromEntries(
      Object.keys(env)
        .filter(k => /^(AT|CELCOM|SMS_HTTP|TWILIO)_/.test(k))
        .map(k => [k, str(env, k)]),
    ),
    smsDryRun: bool(env, 'SMS_DRY_RUN', true),
    defaultCountryCode: str(env, 'DEFAULT_COUNTRY_CODE', '254').replace(/\D/g, ''),
    siteTimeZone: str(env, 'SITE_TIMEZONE', 'Africa/Nairobi'),
    cooldownMs: num(env, 'COOLDOWN_SECONDS', 120) * 1000,
    staleEventMs: num(env, 'STALE_EVENT_MINUTES', 15) * 60_000,
    maxSmsDelayMs: num(env, 'MAX_SMS_DELAY_MINUTES', 60) * 60_000,
    maxSmsPerPersonPerDay: num(env, 'MAX_SMS_PER_PERSON_PER_DAY', 10),
    deviceDirections: directions,
    fallbackDirection: fallback,
    siteNames: parseMap(str(env, 'SITE_NAMES')),
    templateIn: str(env, 'TEMPLATE_IN', 'Hi {firstName}, you checked IN at {site} at {time} on {date}.'),
    templateOut: str(env, 'TEMPLATE_OUT', 'Hi {firstName}, you checked OUT of {site} at {time} on {date}.'),
    dbPath: str(env, 'DB_PATH', './data/attendance-sms.db'),
    logLevel: level as Config['logLevel'],
  };
}

/** Throws a readable error listing every missing setting needed for the chosen mode. */
export function assertRequired(cfg: Config, needs: { hct?: boolean; webhook?: boolean }): void {
  const missing: string[] = [];
  if (needs.hct) {
    if (!cfg.hct.baseUrl) missing.push('HCT_BASE_URL');
    if (!cfg.hct.appKey) missing.push('HCT_APP_KEY');
    if (!cfg.hct.secretKey) missing.push('HCT_SECRET_KEY');
  }
  if (needs.webhook && !cfg.webhook.secret) missing.push('HCT_WEBHOOK_SECRET');
  if (missing.length) throw new Error(`Missing configuration: ${missing.join(', ')} (see .env.example)`);
}
