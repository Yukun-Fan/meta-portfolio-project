import { beforeEach, describe, expect, it } from 'vitest';
import {
  BOOKING_STORAGE_KEY,
  BOOKING_STORAGE_VERSION,
  clearBooking,
  loadBooking,
  saveBooking,
} from './bookingStorage.js';

const BOOKING = {
  firstName: 'Taylor',
  lastName: 'Reid',
  email: 'taylor@example.com',
  date: '2026-12-24',
  time: '19:30',
  guests: 4,
  occasion: 'birthday',
  specialRequest: 'Window table',
};

describe('bookingStorage', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it('round-trips a confirmed booking', () => {
    expect(saveBooking(BOOKING)).toBe(true);
    expect(loadBooking()).toEqual(BOOKING);
  });

  it('scopes the record to the tab and namespaces the key', () => {
    saveBooking(BOOKING);

    expect(BOOKING_STORAGE_KEY).toMatch(/^little-lemon:/);
    expect(window.sessionStorage.getItem(BOOKING_STORAGE_KEY)).toContain('"version":1');
  });

  it('returns null when nothing has been stored', () => {
    expect(loadBooking()).toBeNull();
  });

  it('ignores a corrupted payload instead of throwing', () => {
    window.sessionStorage.setItem(BOOKING_STORAGE_KEY, '{not json');

    expect(loadBooking()).toBeNull();
  });

  it('ignores records written by another version of the app', () => {
    window.sessionStorage.setItem(
      BOOKING_STORAGE_KEY,
      JSON.stringify({ version: BOOKING_STORAGE_VERSION + 1, booking: BOOKING }),
    );

    expect(loadBooking()).toBeNull();
  });

  it('ignores records that are missing the details the confirmation needs', () => {
    window.sessionStorage.setItem(
      BOOKING_STORAGE_KEY,
      JSON.stringify({ version: BOOKING_STORAGE_VERSION, booking: { date: '2026-12-24' } }),
    );

    expect(loadBooking()).toBeNull();
  });

  it('refuses to store an incomplete booking', () => {
    expect(saveBooking({ date: '2026-12-24', time: '19:30' })).toBe(false);
    expect(loadBooking()).toBeNull();
  });

  it('forgets the booking on request', () => {
    saveBooking(BOOKING);

    expect(clearBooking()).toBe(true);
    expect(loadBooking()).toBeNull();
  });

  it('degrades quietly when the browser blocks storage', () => {
    const descriptor = Object.getOwnPropertyDescriptor(window, 'sessionStorage');
    Object.defineProperty(window, 'sessionStorage', {
      configurable: true,
      get() {
        throw new Error('storage blocked');
      },
    });

    try {
      expect(saveBooking(BOOKING)).toBe(false);
      expect(loadBooking()).toBeNull();
      expect(clearBooking()).toBe(false);
    } finally {
      if (descriptor) {
        Object.defineProperty(window, 'sessionStorage', descriptor);
      } else {
        delete window.sessionStorage;
      }
    }
  });
});
