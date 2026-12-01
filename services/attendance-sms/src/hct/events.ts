// Normalises HCT access-control authentication events (webhook batches or polled batches)
// into a flat AttendanceEvent. Payload structure: docs/guides/receiving-events.md#event-shapes-you-will-see

/** "Access granted" authentication message types (see docs/use-cases/attendance-sms-notifications.md#3-which-events-to-consume). */
export const GRANTED_EVENT_TYPES = [
  110001, 110002, 110003, 110004, 110005, 110006, 110008, 110009, 110010, 110011, 110012, 110013, 110018, 110020, 110022, 110023, 110024,
] as const;
export const GRANTED_MSG_TYPES: string[] = GRANTED_EVENT_TYPES.map(n => `Msg${n}`);
const GRANTED = new Set<number>(GRANTED_EVENT_TYPES);

export interface AttendanceEvent {
  key: string; // idempotency key
  eventType: number;
  occurredAt: number; // epoch ms
  occurTimeRaw: string;
  live: boolean; // false = uploaded late after the device was offline (currentEvent = 0)
  deviceSerial: string;
  deviceName: string;
  areaName: string;
  elementName: string;
  cardReaderId: string;
  personId: string;
  firstName: string;
  lastName: string;
  phone: string; // as reported by the device; may be empty
  authResult: number; // 1 success
  attendanceStatus: number; // 0 undefined, 1 check-in, 2 check-out, 3/4 break, 5/6 overtime
}

export function isGranted(eventType: number): boolean {
  return GRANTED.has(eventType);
}

/** Parses ISO 8601 (with offset or Z) and falls back to "yyyy-MM-dd HH:mm:ss" (treated as UTC if no zone). */
export function parseEventTime(s: unknown): number {
  if (typeof s === 'number') return s > 1e12 ? s : s * 1000;
  if (typeof s !== 'string' || !s) return NaN;
  const iso = s.includes('T') ? s : s.replace(' ', 'T') + (/[zZ]|[+-]\d\d:?\d\d$/.test(s) ? '' : 'Z');
  return Date.parse(iso);
}

const asStr = (v: unknown): string => (v === undefined || v === null ? '' : String(v)).trim();
const asNum = (v: unknown, def: number): number => {
  const n = Number(v);
  return v === undefined || v === null || v === '' || !Number.isFinite(n) ? def : n;
};

/** Accepts a webhook body ({batchId, list}), a polled data object ({batchId, event}), an array, or a single event. */
export function extractAttendanceEvents(payload: unknown): AttendanceEvent[] {
  const p = payload as Record<string, unknown> | unknown[] | null;
  const items: unknown[] = Array.isArray(p)
    ? p
    : Array.isArray((p as any)?.list)
      ? (p as any).list
      : Array.isArray((p as any)?.event)
        ? (p as any).event
        : p
          ? [p]
          : [];

  const out: AttendanceEvent[] = [];
  for (const it of items as any[]) {
    if (it?.type && it.type !== 'event') continue; // alarms in webhook batches
    const ev = it?.data?.openDoorInfo?.event;
    const b = ev?.basicInfo;
    const i = ev?.intelliInfo;
    if (!b || !i) continue; // not an access-control authentication event

    const outerType = asStr(it?.basicInfo?.msgType ?? it?.basicInfo?.eventType).replace(/^Msg\s*/i, '');
    const eventType = asNum(b.eventType ?? outerType, 0);
    const occurTimeRaw = asStr(b.occurTime ?? it?.basicInfo?.occurrenceTime);
    const occurredAt = parseEventTime(occurTimeRaw);
    const deviceSerial = asStr(b.deviceSerial ?? it?.basicInfo?.device?.deviceSerial);
    const personId = asStr(i.personId);
    const serialNo = b.serialNo;

    const key =
      deviceSerial && serialNo !== undefined && serialNo !== null && serialNo !== ''
        ? `${deviceSerial}:${serialNo}`
        : `${personId}:${occurTimeRaw}:${eventType}:${deviceSerial}`;

    out.push({
      key,
      eventType,
      occurredAt: Number.isFinite(occurredAt) ? occurredAt : Date.now(),
      occurTimeRaw,
      live: asNum(b.currentEvent, 1) !== 0,
      deviceSerial,
      deviceName: asStr(b.deviceName ?? it?.basicInfo?.device?.name),
      areaName: asStr(b.areaName),
      elementName: asStr(b.elementName),
      cardReaderId: asStr(b.cardReaderId),
      personId,
      firstName: asStr(i.firstName),
      lastName: asStr(i.lastName),
      phone: asStr(i.phoneNum),
      authResult: asNum(i.authResult, 1),
      attendanceStatus: asNum(i.attendanceStatus, 0),
    });
  }
  return out;
}
