import { describe, expect, it } from 'vitest';
import {
  BOOKING_WINDOW_DAYS,
  GUESTS_MAX,
  emptyBooking,
  formatDateLabel,
  formatTimeLabel,
  addDays,
  isFormValid,
  maxBookingDate,
  parseISODate,
  toBookingPayload,
  toISODate,
  validateBooking,
  validateDate,
  validateEmail,
  validateGuests,
  validateName,
  validateOccasion,
  validateSpecialRequest,
  validateTime,
} from './validation.js';

/** Fixed clock so the date rules never depend on when the suite runs. */
const TODAY = new Date(2026, 10, 29); // 29 November 2026, local time

const VALID_FORM = {
  firstName: 'Taylor',
  lastName: 'Reid',
  email: 'taylor@example.com',
  date: toISODate(TODAY),
  time: '19:00',
  guests: '2',
  occasion: 'birthday',
  specialRequest: 'Window table please.',
};

describe('date helpers', () => {
  it('formats a Date as a local ISO day', () => {
    expect(toISODate(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(toISODate(new Date(2026, 11, 31))).toBe('2026-12-31');
  });

  it('does not shift the day for timezones behind or ahead of UTC', () => {
    // 23:30 local must stay on the same calendar day.
    expect(toISODate(new Date(2026, 5, 30, 23, 30))).toBe('2026-06-30');
    expect(toISODate(new Date(2026, 5, 30, 0, 15))).toBe('2026-06-30');
  });

  it('parses a valid ISO day into local midnight', () => {
    const parsed = parseISODate('2026-12-24');
    expect(parsed).toBeInstanceOf(Date);
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(11);
    expect(parsed.getDate()).toBe(24);
  });

  it.each(['2026-02-31', '2026-13-01', '24-12-2026', '', 'tomorrow', null])(
    'rejects %s as an ISO day',
    (value) => {
      expect(parseISODate(value)).toBeNull();
    },
  );

  it('adds days across month and year boundaries', () => {
    expect(toISODate(addDays(new Date(2026, 0, 31), 1))).toBe('2026-02-01');
    expect(toISODate(addDays(new Date(2026, 11, 31), 1))).toBe('2027-01-01');
  });

  it('opens the booking window 90 days ahead', () => {
    expect(maxBookingDate(TODAY)).toBe(toISODate(addDays(TODAY, BOOKING_WINDOW_DAYS)));
    expect(BOOKING_WINDOW_DAYS).toBe(90);
  });
});

describe('formatting helpers', () => {
  it.each([
    ['17:00', '5:00 PM'],
    ['19:30', '7:30 PM'],
    ['12:00', '12:00 PM'],
    ['00:00', '12:00 AM'],
  ])('formats %s as %s', (input, expected) => {
    expect(formatTimeLabel(input)).toBe(expected);
  });

  it('returns an empty string for missing or malformed times', () => {
    expect(formatTimeLabel('')).toBe('');
    expect(formatTimeLabel('7pm')).toBe('');
    expect(formatTimeLabel(undefined)).toBe('');
  });

  it('formats an ISO day as a long, readable date', () => {
    expect(formatDateLabel('2026-12-24')).toBe('Thursday, December 24, 2026');
    expect(formatDateLabel('not-a-date')).toBe('');
  });
});

describe('validateName', () => {
  it('accepts letters, spaces, apostrophes and hyphens', () => {
    expect(validateName('Taylor', 'First name')).toBeNull();
    expect(validateName("Anne-Marie O'Neil", 'First name')).toBeNull();
  });

  it('requires a value', () => {
    expect(validateName('', 'First name')).toBe('Please enter your first name.');
  });

  it('rejects values that are too short', () => {
    expect(validateName('A', 'First name')).toBe('First name must be at least 2 characters long.');
  });

  it('rejects digits and symbols', () => {
    expect(validateName('Taylor99', 'First name')).toBe(
      'First name can only contain letters, spaces, apostrophes and hyphens.',
    );
  });
});

describe('validateEmail', () => {
  it('accepts a normal address', () => {
    expect(validateEmail('taylor@example.com')).toBeNull();
  });

  it('requires a value', () => {
    expect(validateEmail('')).toBe('Please enter your email so we can send the confirmation.');
  });

  it.each(['taylor@', 'taylor.example.com', 'taylor@example', '@example.com'])(
    'rejects %s',
    (value) => {
      expect(validateEmail(value)).toContain('Enter a valid email address');
    },
  );
});

describe('validateDate', () => {
  it('accepts today and the last day of the window', () => {
    expect(validateDate(toISODate(TODAY), TODAY)).toBeNull();
    expect(validateDate(maxBookingDate(TODAY), TODAY)).toBeNull();
  });

  it('requires a value', () => {
    expect(validateDate('', TODAY)).toBe('Please choose a date for your visit.');
  });

  it('rejects dates in the past', () => {
    expect(validateDate(toISODate(addDays(TODAY, -1)), TODAY)).toBe(
      'We cannot take reservations for a date in the past.',
    );
  });

  it('rejects dates beyond the booking window', () => {
    expect(validateDate(toISODate(addDays(TODAY, BOOKING_WINDOW_DAYS + 1)), TODAY)).toContain(
      'Online reservations open 90 days ahead',
    );
  });

  it('rejects malformed dates', () => {
    expect(validateDate('2026-02-31', TODAY)).toBe('Please enter a valid date.');
  });
});

describe('validateTime', () => {
  it('accepts a slot that is still available', () => {
    expect(validateTime('19:00', ['18:30', '19:00'])).toBeNull();
  });

  it('requires a value', () => {
    expect(validateTime('', ['19:00'])).toBe('Please choose a time for your table.');
  });

  it('rejects a slot that is no longer on the list', () => {
    expect(validateTime('19:00', ['20:00'])).toBe(
      'That time is no longer available. Please pick one of the open slots.',
    );
  });
});

describe('validateGuests', () => {
  it('accepts whole numbers inside the range', () => {
    expect(validateGuests('1')).toBeNull();
    expect(validateGuests(String(GUESTS_MAX))).toBeNull();
  });

  it('requires a value', () => {
    expect(validateGuests('')).toBe('Please tell us how many guests are coming.');
  });

  it('rejects fractions', () => {
    expect(validateGuests('2.5')).toBe('Please enter a whole number of guests.');
  });

  it('rejects numbers below one', () => {
    expect(validateGuests('0')).toBe('A reservation needs at least 1 guest.');
  });

  it('points larger parties to the phone number', () => {
    expect(validateGuests(String(GUESTS_MAX + 1))).toContain('(312) 555-0198');
  });
});

describe('optional fields', () => {
  it('accepts an empty occasion', () => {
    expect(validateOccasion('')).toBeNull();
    expect(validateOccasion(undefined)).toBeNull();
  });

  it('rejects an occasion outside the list', () => {
    expect(validateOccasion('party')).toBe('Please choose an occasion from the list.');
  });

  it('accepts a special request within the character limit', () => {
    expect(validateSpecialRequest('High chair for a toddler')).toBeNull();
    expect(validateSpecialRequest('')).toBeNull();
  });

  it('rejects a special request that is too long', () => {
    expect(validateSpecialRequest('a'.repeat(201))).toBe(
      'Special requests are limited to 200 characters.',
    );
  });
});

describe('validateBooking', () => {
  it('reports every missing required field on an empty form', () => {
    const errors = validateBooking(emptyBooking, { today: TODAY, availableTimes: ['19:00'] });

    expect(Object.keys(errors).sort()).toEqual([
      'date',
      'email',
      'firstName',
      'guests',
      'lastName',
      'time',
    ]);
    expect(isFormValid(errors)).toBe(false);
  });

  it('returns no errors for a complete reservation', () => {
    const errors = validateBooking(VALID_FORM, { today: TODAY, availableTimes: ['19:00'] });

    expect(errors).toEqual({});
    expect(isFormValid(errors)).toBe(true);
  });

  it('treats the occasion and the special request as optional', () => {
    const errors = validateBooking(
      { ...VALID_FORM, occasion: '', specialRequest: '' },
      { today: TODAY, availableTimes: ['19:00'] },
    );

    expect(errors).toEqual({});
  });

  it('flags a time that disappeared from the availability list', () => {
    const errors = validateBooking(VALID_FORM, { today: TODAY, availableTimes: ['18:00'] });

    expect(errors.time).toBe('That time is no longer available. Please pick one of the open slots.');
  });
});

describe('toBookingPayload', () => {
  it('trims text, lowercases the email and casts the guest count', () => {
    expect(
      toBookingPayload({
        ...VALID_FORM,
        firstName: '  Taylor ',
        lastName: ' Reid  ',
        email: 'Taylor@Example.COM ',
        guests: '4',
        specialRequest: '  Window table please.  ',
      }),
    ).toEqual({
      ...VALID_FORM,
      firstName: 'Taylor',
      lastName: 'Reid',
      email: 'taylor@example.com',
      guests: 4,
      specialRequest: 'Window table please.',
    });
  });
});
