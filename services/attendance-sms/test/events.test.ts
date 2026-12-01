import assert from 'node:assert/strict';
import { test } from 'node:test';
import { extractAttendanceEvents, GRANTED_MSG_TYPES, isGranted, parseEventTime } from '../src/hct/events.ts';
import { fixture } from './helpers.ts';

test('extracts the authentication event from a webhook batch and ignores alarms', () => {
  const events = extractAttendanceEvents(fixture('webhook-checkin.json'));
  assert.equal(events.length, 1);
  const e = events[0]!;
  assert.equal(e.key, 'FZ0000001:484');
  assert.equal(e.eventType, 110013);
  assert.equal(e.personId, '549648292066532352');
  assert.equal(e.firstName, 'Jane');
  assert.equal(e.phone, '0700000001');
  assert.equal(e.attendanceStatus, 1);
  assert.equal(e.authResult, 1);
  assert.equal(e.live, true);
  assert.equal(e.areaName, 'Head Office');
  assert.equal(e.occurredAt, Date.parse('2026-12-01T05:02:07Z'));
});

test('extracts events from a polled batch ({event: [...]})', () => {
  const events = extractAttendanceEvents(fixture('poll-checkout.json'));
  assert.equal(events.length, 1);
  assert.equal(events[0]!.attendanceStatus, 2);
  assert.equal(events[0]!.key, 'FZ0000002:9001');
  assert.equal(events[0]!.phone, '');
});

test('falls back to a composite key when serialNo is missing', () => {
  const p = fixture('poll-checkout.json') as any;
  delete p.event[0].data.openDoorInfo.event.basicInfo.serialNo;
  const [e] = extractAttendanceEvents(p);
  assert.equal(e!.key, '549648292066532352:2026-12-01T17:31:55+03:00:110003:FZ0000002');
});

test('marks offline (backfilled) events', () => {
  const p = fixture('poll-checkout.json') as any;
  p.event[0].data.openDoorInfo.event.basicInfo.currentEvent = 0;
  assert.equal(extractAttendanceEvents(p)[0]!.live, false);
});

test('ignores events without openDoorInfo and empty payloads', () => {
  assert.deepEqual(extractAttendanceEvents({ batchId: 'x', list: [{ type: 'event', data: { vehicleRelatedInfo: {} } }] }), []);
  assert.deepEqual(extractAttendanceEvents(null), []);
  assert.deepEqual(extractAttendanceEvents({}), []);
});

test('granted types exclude duress, temperature and denials', () => {
  assert.equal(GRANTED_MSG_TYPES.length, 17);
  assert.ok(isGranted(110013));
  assert.ok(!isGranted(110007)); // duress
  assert.ok(!isGranted(110019)); // temperature measured
  assert.ok(!isGranted(110514)); // no access level
});

test('parses ISO and "yyyy-MM-dd HH:mm:ss" times', () => {
  assert.equal(parseEventTime('2026-12-01T08:00:00+03:00'), Date.parse('2026-12-01T05:00:00Z'));
  assert.equal(parseEventTime('2026-12-01 05:00:00'), Date.parse('2026-12-01T05:00:00Z'));
  assert.ok(Number.isNaN(parseEventTime('')));
});
