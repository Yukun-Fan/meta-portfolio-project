import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  LOAD_TIMES_ERROR,
  UPDATE_TIMES,
  initializeTimes,
  updateTimes,
  useAvailableTimes,
} from './useAvailableTimes.js';
import { fetchAPI } from '../utils/bookingAPI.js';
import { addDays, toISODate } from '../utils/validation.js';

describe('initializeTimes', () => {
  it('returns the slots the API reports for the date', () => {
    const api = vi.fn().mockReturnValue(['18:00', '20:00']);

    expect(initializeTimes('2026-12-24', api)).toEqual(['18:00', '20:00']);
    expect(api).toHaveBeenCalledWith('2026-12-24');
  });

  it('falls back to the real availability API by default', () => {
    const date = addDays(new Date(), 10);
    const iso = toISODate(date);

    expect(initializeTimes(iso)).toEqual(fetchAPI(iso));
  });

  it('returns an empty list when the API throws', () => {
    const api = vi.fn(() => {
      throw new Error('network down');
    });

    expect(initializeTimes('2026-12-24', api)).toEqual([]);
  });

  it('never returns undefined when the API misbehaves', () => {
    expect(initializeTimes('2026-12-24', () => undefined)).toEqual([]);
  });
});

describe('updateTimes', () => {
  it('replaces the list with the slots for the new date', () => {
    const state = ['17:00', '17:30'];

    expect(updateTimes(state, { type: UPDATE_TIMES, times: ['19:00'] })).toEqual(['19:00']);
  });

  it('empties the list when a date has no availability', () => {
    expect(updateTimes(['19:00'], { type: UPDATE_TIMES, times: [] })).toEqual([]);
  });

  it('keeps the current state for an unknown action', () => {
    const state = ['17:00'];
    const next = updateTimes(state, { type: 'SOMETHING_ELSE' });

    expect(next).toBe(state);
  });

  it('keeps the current state for a malformed action', () => {
    const state = ['17:00'];

    expect(updateTimes(state, undefined)).toBe(state);
  });
});

describe('useAvailableTimes', () => {
  it('starts with the slots of the initial date', () => {
    const api = vi.fn().mockReturnValue(['18:00', '18:30']);
    const { result } = renderHook(() => useAvailableTimes('2026-12-24', api));

    expect(api).toHaveBeenCalledWith('2026-12-24');
    expect(result.current.availableTimes).toEqual(['18:00', '18:30']);
    expect(result.current.error).toBeNull();
  });

  it('refreshes the slots when the guest picks another date', () => {
    const api = vi
      .fn()
      .mockReturnValueOnce(['18:00'])
      .mockReturnValueOnce(['20:00', '20:30']);
    const { result } = renderHook(() => useAvailableTimes('2026-12-24', api));

    act(() => {
      result.current.changeDate('2026-12-25');
    });

    expect(api).toHaveBeenLastCalledWith('2026-12-25');
    expect(result.current.availableTimes).toEqual(['20:00', '20:30']);
  });

  it('reports a readable error and clears the slots when loading fails', () => {
    const api = vi.fn().mockReturnValue(['18:00']);
    const { result } = renderHook(() => useAvailableTimes('2026-12-24', api));

    api.mockImplementation(() => {
      throw new Error('offline');
    });

    act(() => {
      result.current.changeDate('2026-12-25');
    });

    expect(result.current.availableTimes).toEqual([]);
    expect(result.current.error).toBe(LOAD_TIMES_ERROR);
  });
  it('clears a previous error after a successful reload', () => {
    const api = vi.fn().mockReturnValue(['18:00']);
    const { result } = renderHook(() => useAvailableTimes('2026-12-24', api));

    api.mockImplementationOnce(() => {
      throw new Error('offline');
    });

    act(() => {
      result.current.changeDate('2026-12-25');
    });
    expect(result.current.error).toBe(LOAD_TIMES_ERROR);

    act(() => {
      result.current.changeDate('2026-12-26');
    });

    expect(result.current.error).toBeNull();
  });



  it('exposes the date the current slots belong to', () => {
    const api = vi.fn().mockReturnValue(['18:00']);
    const { result } = renderHook(() => useAvailableTimes('2026-12-24', api));

    expect(result.current.date).toBe('2026-12-24');

    act(() => {
      result.current.changeDate('2026-12-27');
    });

    expect(result.current.date).toBe('2026-12-27');
  });

  it('retries the date that failed instead of the initial one', () => {
    const api = vi
      .fn()
      .mockReturnValueOnce(['18:00'])
      .mockImplementationOnce(() => {
        throw new Error('offline');
      })
      .mockReturnValueOnce(['20:00', '20:30']);
    const { result } = renderHook(() => useAvailableTimes('2026-12-24', api));

    act(() => {
      result.current.changeDate('2026-12-25');
    });
    expect(result.current.error).toBe(LOAD_TIMES_ERROR);

    act(() => {
      result.current.reload();
    });

    expect(api).toHaveBeenLastCalledWith('2026-12-25');
    expect(result.current.availableTimes).toEqual(['20:00', '20:30']);
    expect(result.current.error).toBeNull();
  });
});
