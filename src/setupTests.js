import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeAll, vi } from 'vitest';

/**
 * Shared test setup.
 *
 * - `@testing-library/jest-dom` adds accessible matchers such as
 *   `toBeInTheDocument()` or `toHaveAccessibleDescription()`.
 * - React Testing Library unmounts every tree between tests so one test can
 *   never leak DOM into the next one.
 */
afterEach(() => {
  cleanup();
});

beforeAll(() => {
  // jsdom does not implement matchMedia, which some a11y helpers probe for.
  if (!window.matchMedia) {
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  }
});
