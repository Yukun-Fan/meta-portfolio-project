import { describe, expect, it } from 'vitest';
import {
  ALL_SLOTS,
  cancelAPI,
  fetchAPI,
  submitAPI,
} from './bookingAPI.js';
import { BOOKING_WINDOW_DAYS, addDays, toISODate } from './validation.js';

const NOW = new Date(2026, 11, 24, 12, 0); // 24 December 2026, noon, local time
const FUTURE_DAY = '2026-12-28';

const toMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

describe('ALL_SLOTS', () => {
  it('covers the service from 5:00 PM to 10:00 PM in 30 minute steps', () => {
    expect(ALL_SLOTS[0]).toBe('17:00');
    expect(ALL_SLOTS.at(-1)).toBe('22:00');
    expect(ALL_SLOTS).toHaveLength(11);
  });

  it('is sorted and free of duplicates', () => {
    const unique = new Set(ALL_SLOTS);
    expect(unique.size).toBe(ALL_SLOTS.length);
    expect([...ALL_SLOTS].sort()).toEqual(ALL_SLOTS);
  });
});

describe('fetchAPI', () => {
  it('returns the same slots for the same date (deterministic availability)', () => {
    const first = fetchAPI(FUTURE_DAY, NOW);
    const second = fetchAPI(FUTURE_DAY, NOW);

    expect(first.length).toBeGreaterThan(0);
    expect(second).toEqual(first);
  });

  it('only returns slots the kitchen actually serves', () => {
    const slots = fetchAPI(FUTURE_DAY, NOW);

    slots.forEach((slot) => expect(ALL_SLOTS).toContain(slot));
  });

  it('produces different availability for different dates', () => {
    expect(fetchAPI('2026-12-29', NOW)).not.toEqual(fetchAPI('2026-12-30', NOW));
  });

  it.each(['', 'tomorrow', '2026-02-31', '2026-12-24T19:00', null])(
    'returns no slots for the malformed date %s',
    (value) => {
      expect(fetchAPI(value, NOW)).toEqual([]);
    },
  );

  it('returns no slots for a date in the past', () => {
    expect(fetchAPI('2026-12-23', NOW)).toEqual([]);
  });

  it('returns no slots beyond the booking window', () => {
    const tooFar = toISODate(addDays(NOW, BOOKING_WINDOW_DAYS + 1));
    const lastDay = toISODate(addDays(NOW, BOOKING_WINDOW_DAYS));

    expect(fetchAPI(tooFar, NOW)).toEqual([]);
    expect(fetchAPI(lastDay, NOW).length).toBeGreaterThan(0);
  });

  it('keeps the last bookable day of the window open', () => {
    expect(fetchAPI('2026-12-24', NOW).length).toBeGreaterThan(0);
  });

  it('drops same-day slots that are less than an hour away', () => {
    const slots = fetchAPI('2026-12-24', NOW);

    expect(slots.length).toBeGreaterThan(0);
    slots.forEach((slot) => expect(toMinutes(slot)).toBeGreaterThan(12 * 60 + 60));
  });

  it('offers nothing today once the kitchen has closed', () => {
    expect(fetchAPI('2026-12-24', new Date(2026, 11, 24, 22, 30))).toEqual([]);
  });
});

describe('submitAPI', () => {
  const payload = {
    firstName: 'Taylor',
    lastName: 'Reid',
    email: 'taylor@example.com',
    date: FUTURE_DAY,
    time: '19:00',
    guests: 2,
  };

  it('accepts a complete reservation', async () => {
    await expect(submitAPI(payload, 0)).resolves.toBe(true);
  });

  it.each(['email', 'date', 'time'])('rejects a reservation without %s', async (field) => {
    await expect(submitAPI({ ...payload, [field]: '' }, 0)).resolves.toBe(false);
  });

  it('resolves to false when the payload is missing', async () => {
    await expect(submitAPI(undefined, 0)).resolves.toBe(false);
  });
});

describe('cancelAPI', () => {
  it('confirms the cancellation', async () => {
    await expect(cancelAPI(0)).resolves.toBe(true);
  });
});
