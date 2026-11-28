import { useEffect } from 'react';

export const SITE_NAME = 'Little Lemon';

/**
 * Keeps `document.title` in sync with the current route.
 *
 * Every page sets its own title so screen-reader users and browser tabs get a
 * meaningful label after client-side navigation (WCAG 2.4.2 Page Titled).
 */
export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
  }, [title]);
}
