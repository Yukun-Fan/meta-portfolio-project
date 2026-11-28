/**
 * Fake booking API.
 *
 * The capstone has no backend, so both endpoints are simulated in the browser:
 * - `fetchAPI(date)`   -> the time slots that are still open for a given day
 * - `submitAPI(payload)` -> `true` when the reservation was accepted
 *
 * Availability is seeded from the date itself, which means the same date always
 * returns the same slot list. Without that, React re-renders would shuffle the
 * options under the guest's cursor, and tests could not assert on the result.
 */

import { maxBookingDate, parseISODate, toISODate } from './validation.js';

export const OPENING_HOUR = 17; // 5:00 PM
export const CLOSING_HOUR = 22; // 10:00 PM
export const SLOT_INTERVAL_MINUTES = 30;
export const SERVICE_DAYS_AHEAD = 90;

/** Every slot the kitchen can serve, before availability is applied. */
export const ALL_SLOTS = buildSlots(OPENING_HOUR, CLOSING_HOUR, SLOT_INTERVAL_MINUTES);

function buildSlots(startHour, endHour, intervalMinutes) {
  const slots = [];
  for (let minutes = startHour * 60; minutes <= endHour * 60; minutes += intervalMinutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    slots.push(`${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`);
  }
  return slots;
}

/** FNV-1a hash: turns a date string into a stable 32 bit seed. */
function hashString(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Tiny deterministic PRNG (mulberry32) so results are reproducible. */
function createRandom(seed) {
  let state = seed;
  return function random() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Returns the available booking slots for a date.
 *
 * Edge cases handled here:
 * - malformed dates            -> no availability
 * - dates in the past          -> no availability ("we are fully booked" UI)
 * - dates beyond the 90 day window -> no availability
 * - today                      -> slots that already started are removed
 *
 * @param {string} date `YYYY-MM-DD`
 * @param {Date} [now] injectable clock so the behaviour is testable
 * @returns {string[]} sorted `HH:mm` slots
 */
export function fetchAPI(date, now = new Date()) {
  const parsedDate = parseISODate(date);
  if (!parsedDate) {
    return [];
  }

  const todayISO = toISODate(now);
  if (date < todayISO || date > maxBookingDate(now)) {
    return [];
  }

  const random = createRandom(hashString(date));
  const isToday = date === todayISO;
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  return ALL_SLOTS.filter((slot) => {
    const [hours, minutes] = slot.split(':').map(Number);
    const slotMinutes = hours * 60 + minutes;

    // Same-day bookings need at least an hour of lead time.
    if (isToday && slotMinutes <= currentMinutes + 60) {
      return false;
    }

    // Roughly two thirds of the tables are still free on any given day.
    return random() > 0.34;
  });
}

/** Resolves after `ms` milliseconds. */
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Simulates `POST /reservations`.
 *
 * @param {object} formData the normalised booking payload
 * @param {number} [latency] fake network latency in ms
 * @returns {Promise<boolean>} `true` when the table was booked
 */
export async function submitAPI(formData, latency = 400) {
  await delay(latency);

  const hasRequiredFields = Boolean(formData?.date && formData?.time && formData?.email);
  return hasRequiredFields;
}

/**
 * Simulates the "cancel booking" endpoint used by the confirmation screen.
 *
 * @returns {Promise<boolean>}
 */
export async function cancelAPI(latency = 300) {
  await delay(latency);
  return true;
}
