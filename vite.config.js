import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { DEFAULT_SITE_URL, applySiteUrl, normalizeSiteUrl } from './src/utils/siteUrl.js';

/**
 * Replaces the `%SITE_URL%` placeholders in `index.html`.
 *
 * `og:image` and `og:url` must be absolute, but the deployment URL is not known
 * when the markup is written, so the document keeps a placeholder that this
 * plugin fills in for both `vite dev` and `vite build`.
 *
 * @param {{ siteUrl: string, warnOnFallback: boolean }} options
 */
function siteUrlPlugin({ siteUrl, warnOnFallback }) {
  return {
    name: 'little-lemon:site-url',
    buildStart() {
      if (warnOnFallback) {
        this.warn(
          `VITE_SITE_URL is not set: canonical and social tags fall back to ${DEFAULT_SITE_URL}.`,
        );
      }
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return applySiteUrl(html, siteUrl);
      },
    },
  };
}

/**
 * Vite + Vitest configuration for the Little Lemon booking app.
 *
 * `npm start`  -> dev server
 * `npm test`   -> Vitest single run against a jsdom environment
 * `npm run test:coverage` -> same run plus a v8 coverage report
 *
 * `VITE_SITE_URL` (shell variable, `.env` or `.env.local`) holds the absolute
 * base URL used by the canonical link and the Open Graph / Twitter tags.
 */
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const configuredSiteUrl = env.VITE_SITE_URL || process.env.VITE_SITE_URL || '';

  return {
    plugins: [
      react(),
      siteUrlPlugin({
        siteUrl: normalizeSiteUrl(configuredSiteUrl),
        warnOnFallback: command === 'build' && !configuredSiteUrl,
      }),
    ],

    server: {
      port: 3000,
      open: false,
    },
    test: {
      environment: 'jsdom',
      setupFiles: './src/setupTests.js',
      include: ['src/**/*.{test,spec}.{js,jsx}'],
      restoreMocks: true,
      coverage: {
        provider: 'v8',
        reporter: ['text', 'html', 'lcov'],
        reportsDirectory: './coverage',
        include: ['src/**/*.{js,jsx}'],
        exclude: [
          'src/main.jsx',
          'src/setupTests.js',
          'src/**/*.test.{js,jsx}',
          'src/**/*.module.css',
        ],
      },
    },
  };
});
