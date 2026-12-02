// Picks the SMS adapter from SMS_PROVIDER. To add a gateway: write a class implementing SmsProvider
// (see provider.ts), then add an entry below and document its variables in .env.example.
import type { Config } from '../config.ts';
import { AfricasTalkingSmsProvider } from './africastalking.ts';
import { CelcomSmsProvider } from './celcom.ts';
import { HttpSmsProvider } from './http.ts';
import { DryRunSmsProvider, type SmsProvider } from './provider.ts';
import { TwilioSmsProvider } from './twilio.ts';

type Settings = Record<string, string>;

interface Adapter {
  required: string[];
  create(s: Settings, fetchImpl?: typeof fetch): SmsProvider;
}

export const SMS_ADAPTERS: Record<string, Adapter> = {
  africastalking: {
    required: ['AT_USERNAME', 'AT_API_KEY'],
    create: (s, fetchImpl) => new AfricasTalkingSmsProvider({
      username: s.AT_USERNAME, apiKey: s.AT_API_KEY, senderId: s.AT_SENDER_ID, baseUrl: s.AT_BASE_URL, fetchImpl,
    }),
  },
  celcom: {
    required: ['CELCOM_API_KEY', 'CELCOM_PARTNER_ID', 'CELCOM_SHORTCODE'],
    create: (s, fetchImpl) => new CelcomSmsProvider({
      apiKey: s.CELCOM_API_KEY, partnerId: s.CELCOM_PARTNER_ID, shortcode: s.CELCOM_SHORTCODE, baseUrl: s.CELCOM_BASE_URL || undefined, fetchImpl,
    }),
  },
  http: {
    required: ['SMS_HTTP_URL'],
    create: (s, fetchImpl) => new HttpSmsProvider({
      url: s.SMS_HTTP_URL, authorization: s.SMS_HTTP_AUTHORIZATION, from: s.SMS_HTTP_FROM, fetchImpl,
    }),
  },
  twilio: {
    required: ['TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'TWILIO_FROM'],
    create: (s, fetchImpl) => new TwilioSmsProvider({
      accountSid: s.TWILIO_ACCOUNT_SID, authToken: s.TWILIO_AUTH_TOKEN, from: s.TWILIO_FROM, baseUrl: s.TWILIO_BASE_URL, fetchImpl,
    }),
  },
};

/** The configured gateway, ignoring SMS_DRY_RUN. Throws a readable error if it isn't set up. */
export function createGateway(cfg: Pick<Config, 'smsProvider' | 'smsSettings'>, fetchImpl?: typeof fetch): SmsProvider {
  const names = Object.keys(SMS_ADAPTERS).join(', ');
  if (!cfg.smsProvider) throw new Error(`Set SMS_PROVIDER in .env to one of: ${names}`);
  const adapter = SMS_ADAPTERS[cfg.smsProvider];
  if (!adapter) throw new Error(`Unknown SMS_PROVIDER "${cfg.smsProvider}". Use one of: ${names}`);
  const missing = adapter.required.filter(k => !cfg.smsSettings[k]);
  if (missing.length) throw new Error(`Missing configuration for SMS_PROVIDER=${cfg.smsProvider}: ${missing.join(', ')} (see .env.example)`);
  return adapter.create(cfg.smsSettings, fetchImpl);
}

/** What the service sends with: the dry-run logger, or the configured gateway. */
export function createSmsProvider(cfg: Pick<Config, 'smsProvider' | 'smsSettings' | 'smsDryRun'>): SmsProvider {
  return cfg.smsDryRun ? new DryRunSmsProvider() : createGateway(cfg);
}
