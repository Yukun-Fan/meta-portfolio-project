/**
 * Booking validation rules.
 *
 * Every validator is a pure function that returns either `null` (no problem)
 * or a human readable error message. Keeping them pure makes the rules easy to
 * unit test and easy to reuse in the form, in the reducer and in tests.
 */

/** How far ahead a guest may book a table. */
export const BOOKING_WINDOW_DAYS = 90;
export const GUESTS_MIN = 1;
export const GUESTS_MAX = 10;
export const SPECIAL_REQUEST_MAX_LENGTH = 200;
export const PHONE_NUMBER = '(312) 555-0198';

export const OCCASIONS = [
  { value: '', label: 'No special occasion' },
  { value: 'birthday', label: 'Birthday' },
  { value: 'anniversary', label: 'Anniversary' },
  { value: 'engagement', label: 'Engagement' },
  { value: 'date-night', label: 'Date night' },
  { value: 'business', label: 'Business meal' },
];

const OCCASION_VALUES = OCCASIONS.map((occasion) => occasion.value);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const NAME_PATTERN = /^[\p{L}][\p{L}\s'.-]*$/u;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** The shape the booking form works with. */
export const emptyBooking = {
  firstName: '',
  lastName: '',
  email: '',
  date: '',
  time: '',
  guests: '',
  occasion: '',
  specialRequest: '',
};

/**
 * Formats a Date as `YYYY-MM-DD` using **local** time.
 * `Date.prototype.toISOString()` is deliberately avoided: it converts to UTC
 * and would shift the date by one day for guests east of Greenwich.
 */
export function toISODate(date = new Date()) {
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * Parses a `YYYY-MM-DD` string into a Date at local midnight.
 * @returns {Date|null} `null` when the input is not a real calendar date
 * (for example `2026-02-31`).
 */
export function parseISODate(value) {
  if (typeof value !== 'string' || !ISO_DATE_PATTERN.test(value)) {
    return null;
  }

  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);

  const isSameDate =
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day;

  return isSameDate ? parsed : null;
}

/** Returns a new Date shifted by `days`, at local midnight. */
export function addDays(date, days) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

/** Last date a guest is allowed to book. */
export function maxBookingDate(today = new Date()) {
  return toISODate(addDays(today, BOOKING_WINDOW_DAYS));
}

/** `18:00` -> `6:00 PM`, used in confirmations and summaries. */
export function formatTimeLabel(time) {
  if (!time || !/^\d{2}:\d{2}$/.test(time)) {
    return '';
  }

  const [hours, minutes] = time.split(':').map(Number);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const twelveHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${twelveHour}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

/** `2026-12-24` -> `Thursday, December 24, 2026`. */
export function formatDateLabel(date) {
  const parsed = parseISODate(date);
  if (!parsed) {
    return '';
  }

  return parsed.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/* ---------------------------------------------------------------------------
   Field level validators
   --------------------------------------------------------------------------- */

export function validateName(value, fieldLabel = 'Name') {
  const trimmed = String(value ?? '').trim();

  if (!trimmed) {
    return `Please enter your ${fieldLabel.toLowerCase()}.`;
  }
  if (trimmed.length < 2) {
    return `${fieldLabel} must be at least 2 characters long.`;
  }
  if (trimmed.length > 50) {
    return `${fieldLabel} must be 50 characters or fewer.`;
  }
  if (!NAME_PATTERN.test(trimmed)) {
    return `${fieldLabel} can only contain letters, spaces, apostrophes and hyphens.`;
  }

  return null;
}

export function validateEmail(value) {
  const trimmed = String(value ?? '').trim();

  if (!trimmed) {
    return 'Please enter your email so we can send the confirmation.';
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return 'Enter a valid email address, for example taylor@example.com.';
  }

  return null;
}

export function validateDate(value, today = new Date()) {
  if (!value) {
    return 'Please choose a date for your visit.';
  }

  const parsed = parseISODate(value);
  if (!parsed) {
    return 'Please enter a valid date.';
  }

  const todayAtMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (parsed < todayAtMidnight) {
    return 'We cannot take reservations for a date in the past.';
  }

  if (toISODate(parsed) > maxBookingDate(today)) {
    return `Online reservations open ${BOOKING_WINDOW_DAYS} days ahead. Please choose an earlier date.`;
  }

  return null;
}

export function validateTime(value, availableTimes = []) {
  if (!value) {
    return 'Please choose a time for your table.';
  }

  if (availableTimes.length > 0 && !availableTimes.includes(value)) {
    return 'That time is no longer available. Please pick one of the open slots.';
  }

  return null;
}

export function validateGuests(value) {
  const raw = String(value ?? '').trim();

  if (!raw) {
    return 'Please tell us how many guests are coming.';
  }

  const guests = Number(raw);
  if (!Number.isInteger(guests)) {
    return 'Please enter a whole number of guests.';
  }
  if (guests < GUESTS_MIN) {
    return 'A reservation needs at least 1 guest.';
  }
  if (guests > GUESTS_MAX) {
    return `Online bookings are for up to ${GUESTS_MAX} guests. For larger parties please call us on ${PHONE_NUMBER}.`;
  }

  return null;
}

export function validateOccasion(value) {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  if (!OCCASION_VALUES.includes(value)) {
    return 'Please choose an occasion from the list.';
  }

  return null;
}

export function validateSpecialRequest(value) {
  const trimmed = String(value ?? '');

  if (trimmed.length > SPECIAL_REQUEST_MAX_LENGTH) {
    return `Special requests are limited to ${SPECIAL_REQUEST_MAX_LENGTH} characters.`;
  }

  return null;
}

/**
 * Validates the whole booking payload.
 *
 * @param {object} formData the current form values
 * @param {{ availableTimes?: string[], today?: Date }} options
 * @returns {Record<string, string>} field name -> error message (empty when valid)
 */
export function validateBooking(formData, options = {}) {
  const { availableTimes = [], today = new Date() } = options;
  const data = { ...emptyBooking, ...formData };
  const errors = {};

  const firstNameError = validateName(data.firstName, 'First name');
  if (firstNameError) errors.firstName = firstNameError;

  const lastNameError = validateName(data.lastName, 'Last name');
  if (lastNameError) errors.lastName = lastNameError;

  const emailError = validateEmail(data.email);
  if (emailError) errors.email = emailError;

  const dateError = validateDate(data.date, today);
  if (dateError) errors.date = dateError;

  const timeError = validateTime(data.time, availableTimes);
  if (timeError) errors.time = timeError;

  const guestsError = validateGuests(data.guests);
  if (guestsError) errors.guests = guestsError;

  const occasionError = validateOccasion(data.occasion);
  if (occasionError) errors.occasion = occasionError;

  const specialRequestError = validateSpecialRequest(data.specialRequest);
  if (specialRequestError) errors.specialRequest = specialRequestError;

  return errors;
}

/** `true` when the validation result contains no messages. */
export function isFormValid(errors) {
  return Object.keys(errors).length === 0;
}

/** Normalises the payload that is sent to the booking API. */
export function toBookingPayload(formData) {
  return {
    ...formData,
    firstName: String(formData.firstName ?? '').trim(),
    lastName: String(formData.lastName ?? '').trim(),
    email: String(formData.email ?? '').trim().toLowerCase(),
    guests: Number(formData.guests),
    specialRequest: String(formData.specialRequest ?? '').trim(),
  };
}
