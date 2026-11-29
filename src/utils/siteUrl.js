/**
 * Site URL helpers.
 *
 * Social preview tags (`og:url`, `og:image`, the canonical link) only work with
 * absolute URLs, so the document needs to know where the app is deployed.
 *
 * `vite.config.js` registers a small plugin that replaces every `%SITE_URL%`
 * placeholder in `index.html` with `normalizeSiteUrl(process.env.VITE_SITE_URL)`,
 * for both the dev server and the production build.
 */

/** Used when `VITE_SITE_URL` is not set (local development, CI builds). */
export const DEFAULT_SITE_URL = 'http://localhost:5173';

const HTTP_PROTOCOL = /^https?:\/\//i;
/** Any scheme with `//`, e.g. `ftp://` — used to reject non-http URLs. */
const ANY_SCHEME = /^[a-z][a-z0-9+.-]*:\/\//i;

/**
 * Turns whatever is in `VITE_SITE_URL` into a clean origin (+ optional base
 * path) without a trailing slash.
 *
 * A bare host such as `little-lemon.vercel.app` gets an `https://` prefix; an
 * empty or unparsable value falls back to `DEFAULT_SITE_URL` so the build can
 * never emit a broken canonical link.
 *
 * @param {string} [value]
 * @returns {string} for example `https://little-lemon.vercel.app`
 */
export function normalizeSiteUrl(value) {
  const trimmed = typeof value === 'string' ? value.trim() : '';

  if (!trimmed || (ANY_SCHEME.test(trimmed) && !HTTP_PROTOCOL.test(trimmed))) {
    return DEFAULT_SITE_URL;
  }

  const candidate = HTTP_PROTOCOL.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const url = new URL(candidate);

    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return DEFAULT_SITE_URL;
    }

    return `${url.origin}${url.pathname.replace(/\/+$/, '')}`;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

/**
 * Substitutes the `%SITE_URL%` placeholder that `index.html` uses for the
 * canonical link and the Open Graph / Twitter image URLs.
 *
 * @param {string} html the contents of `index.html`
 * @param {string} [siteUrl]
 * @returns {string}
 */
export function applySiteUrl(html, siteUrl = DEFAULT_SITE_URL) {
  return String(html).split('%SITE_URL%').join(normalizeSiteUrl(siteUrl));
}
