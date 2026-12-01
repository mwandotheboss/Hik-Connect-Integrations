import { readFileSync } from 'node:fs';
import { loadConfig, type Config } from '../src/config.ts';
import type { HctApi } from '../src/hct/client.ts';
import type { AttendanceEvent } from '../src/hct/events.ts';

export function fixture(name: string): unknown {
  return JSON.parse(readFileSync(new URL(`../fixtures/${name}`, import.meta.url), 'utf8'));
}

export function testConfig(overrides: Record<string, string> = {}): Config {
  return loadConfig({
    HCT_BASE_URL: 'https://example.invalid',
    HCT_APP_KEY: 'ak',
    HCT_SECRET_KEY: 'sk',
    SITE_TIMEZONE: 'Africa/Nairobi',
    DEFAULT_COUNTRY_CODE: '254',
    ...overrides,
  });
}

export const T0 = Date.parse('2026-12-01T08:02:07+03:00');

export function event(over: Partial<AttendanceEvent> = {}): AttendanceEvent {
  return {
    key: 'FZ1:1',
    eventType: 110013,
    occurredAt: T0,
    occurTimeRaw: '2026-12-01T08:02:07+03:00',
    live: true,
    deviceSerial: 'FZ1',
    deviceName: 'Front Door Terminal',
    areaName: 'Head Office',
    elementName: 'Front Door',
    cardReaderId: 'R1',
    personId: 'P1',
    firstName: 'Jane',
    lastName: 'Doe',
    phone: '0700000001',
    authResult: 1,
    attendanceStatus: 1,
    ...over,
  };
}

export class FakeHct implements HctApi {
  calls: { path: string; body: unknown }[] = [];
  phones: Record<string, string> = {};
  fail = false;
  async call<T>(path: string, body?: unknown): Promise<T> {
    this.calls.push({ path, body });
    if (this.fail) throw new Error('OPEN000001: boom');
    if (path.endsWith('/persons/get')) {
      const id = (body as { personId: string }).personId;
      return { personInfo: { personId: id, phone: this.phones[id] ?? '' } } as T;
    }
    return {} as T;
  }
}
