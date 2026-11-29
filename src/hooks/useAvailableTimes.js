import { useCallback, useReducer, useState } from 'react';
import { fetchAPI } from '../utils/bookingAPI.js';
import { toISODate } from '../utils/validation.js';

/**
 * Slot state for the booking page.
 *
 * The naming intentionally mirrors the course material:
 *   `initializeTimes` -> the state the reducer starts with
 *   `updateTimes`     -> the reducer that reacts to the `UPDATE_TIMES` action
 */

export const UPDATE_TIMES = 'UPDATE_TIMES';

export const LOAD_TIMES_ERROR =
  'We could not load the available times. Please try again in a moment.';

/**
 * @param {string} date `YYYY-MM-DD`
 * @param {(date: string) => string[]} api injection point used by the tests
 * @returns {string[]} available slots, never `undefined`
 */
export function initializeTimes(date = toISODate(), api = fetchAPI) {
  try {
    const times = api(date);
    return Array.isArray(times) ? times : [];
  } catch {
    return [];
  }
}

/**
 * Pure reducer for the available times.
 * Unknown actions return the current state so an accidental dispatch can never
 * empty the time dropdown.
 */
export function updateTimes(state, action) {
  switch (action?.type) {
    case UPDATE_TIMES:
      return Array.isArray(action.times) ? action.times : [];
    default:
      return state;
  }
}

/**
 * Keeps the list of bookable slots in sync with the selected date.
 *
 * @param {string} [initialDate] defaults to today
 * @param {(date: string) => string[]} [api] defaults to the fake `fetchAPI`
 * @returns {{
 *   availableTimes: string[],
 *   changeDate: (date: string) => void,
 *   reload: () => void,
 *   date: string,
 *   error: string|null,
 * }} `reload` retries the last requested date, `date` is the one the slots
 *   belong to and `error` is set when the API throws.
 */
export function useAvailableTimes(initialDate = toISODate(), api = fetchAPI) {
  const [availableTimes, dispatch] = useReducer(updateTimes, initialDate, (date) =>
    initializeTimes(date, api),
  );
  const [date, setDate] = useState(initialDate);
  const [error, setError] = useState(null);

  /** Loads the slots for a date; used by the date input's onChange. */
  const changeDate = useCallback(
    (nextDate) => {
      setDate(nextDate);

      try {
        const times = api(nextDate);
        dispatch({ type: UPDATE_TIMES, times: Array.isArray(times) ? times : [] });
        setError(null);
      } catch {
        dispatch({ type: UPDATE_TIMES, times: [] });
        setError(LOAD_TIMES_ERROR);
      }
    },
    [api],
  );

  /** Retries the date that failed, so the guest never has to reload the page. */
  const reload = useCallback(() => changeDate(date), [changeDate, date]);

  return { availableTimes, changeDate, reload, date, error };
}

export default useAvailableTimes;
