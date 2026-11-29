/**
 * Remembers the last confirmed reservation for the current browser tab.
 *
 * The capstone has no back end, so the "booking record" lives in
 * `sessionStorage`: it survives a page reload (the guest can refresh or follow a
 * bookmarked `/reservations/confirmed` link) and disappears when the tab is
 * closed, which matches the lifetime of a booking session.
 *
 * Every helper is defensive on purpose. Private-mode browsers throw on access
 * and a corrupted payload must never crash the confirmation route.
 */

export const BOOKING_STORAGE_KEY = 'little-lemon:last-booking';
export const BOOKING_STORAGE_VERSION = 1;

/** @returns {Storage|null} `sessionStorage`, or `null` when it is unavailable. */
function getStorage() {
  try {
    if (typeof window === 'undefined') {
      return null;
    }

    const store = window.sessionStorage;
    return store && typeof store.getItem === 'function' ? store : null;
  } catch {
    return null;
  }
}

/** The minimum shape the confirmation screen can render. */
function isStoredBooking(value) {
  return Boolean(
    value &&
      typeof value === 'object' &&
      typeof value.date === 'string' &&
      value.date &&
      typeof value.time === 'string' &&
      value.time &&
      typeof value.email === 'string' &&
      value.email,
  );
}

/**
 * Stores the confirmed booking for this tab.
 *
 * @param {object} booking the normalised payload returned by the booking form
 * @returns {boolean} `true` when the record was written
 */
export function saveBooking(booking) {
  const store = getStorage();

  if (!store || !isStoredBooking(booking)) {
    return false;
  }

  try {
    store.setItem(
      BOOKING_STORAGE_KEY,
      JSON.stringify({ version: BOOKING_STORAGE_VERSION, booking }),
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Reads the booking back.
 *
 * @returns {object|null} `null` when there is nothing stored, the payload is
 * corrupted, or it was written by an incompatible version of the app
 */
export function loadBooking() {
  const store = getStorage();

  if (!store) {
    return null;
  }

  try {
    const raw = store.getItem(BOOKING_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw);
    if (parsed?.version !== BOOKING_STORAGE_VERSION) {
      return null;
    }

    return isStoredBooking(parsed.booking) ? parsed.booking : null;
  } catch {
    return null;
  }
}

/** Forgets the stored booking (used by "Book another table" and by cancel). */
export function clearBooking() {
  const store = getStorage();

  if (!store) {
    return false;
  }

  try {
    store.removeItem(BOOKING_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
