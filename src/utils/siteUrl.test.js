import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SITE_URL, applySiteUrl, normalizeSiteUrl } from './siteUrl.js';

// Vitest runs with the project root as the working directory.
const ROOT = process.cwd();
const INDEX_HTML = readFileSync(join(ROOT, 'index.html'), 'utf8');
const MANIFEST = JSON.parse(readFileSync(join(ROOT, 'public', 'site.webmanifest'), 'utf8'));

describe('normalizeSiteUrl', () => {
  it('falls back to the dev server when nothing is configured', () => {
    expect(normalizeSiteUrl()).toBe(DEFAULT_SITE_URL);
    expect(normalizeSiteUrl('')).toBe(DEFAULT_SITE_URL);
    expect(normalizeSiteUrl('   ')).toBe(DEFAULT_SITE_URL);
  });

  it('adds the https protocol to a bare host', () => {
    expect(normalizeSiteUrl('little-lemon.vercel.app')).toBe('https://little-lemon.vercel.app');
  });

  it('drops the trailing slash so URLs can be concatenated', () => {
    expect(normalizeSiteUrl('https://little-lemon.vercel.app/')).toBe(
      'https://little-lemon.vercel.app',
    );
  });

  it('keeps a base path for subdirectory deployments', () => {
    expect(normalizeSiteUrl('https://example.com/little-lemon/')).toBe(
      'https://example.com/little-lemon',
    );
  });

  it('rejects values that are not http(s) URLs', () => {
    expect(normalizeSiteUrl('ftp://example.com')).toBe(DEFAULT_SITE_URL);
    expect(normalizeSiteUrl('not a url')).toBe(DEFAULT_SITE_URL);
    expect(normalizeSiteUrl(42)).toBe(DEFAULT_SITE_URL);
  });
});

describe('applySiteUrl', () => {
  it('replaces every placeholder with the configured origin', () => {
    const html = '<a href="%SITE_URL%/"><img src="%SITE_URL%/og-image.png"></a>';

    expect(applySiteUrl(html, 'https://little-lemon.vercel.app')).toBe(
      '<a href="https://little-lemon.vercel.app/"><img src="https://little-lemon.vercel.app/og-image.png"></a>',
    );
  });

  it('normalises the value it is given', () => {
    expect(applySiteUrl('%SITE_URL%/', 'https://example.com/')).toBe('https://example.com/');
    expect(applySiteUrl('%SITE_URL%/', undefined)).toBe(`${DEFAULT_SITE_URL}/`);
  });
});

describe('index.html social metadata', () => {
  const rendered = applySiteUrl(INDEX_HTML, 'https://little-lemon.vercel.app');

  it('leaves no unresolved placeholders behind', () => {
    expect(rendered).not.toContain('%SITE_URL%');
  });

  it('points the canonical link and the Open Graph image at absolute URLs', () => {
    expect(rendered).toContain('<link rel="canonical" href="https://little-lemon.vercel.app/"');
    expect(rendered).toContain(
      '<meta property="og:image" content="https://little-lemon.vercel.app/og-image.png"',
    );
    expect(rendered).toContain(
      '<meta property="og:url" content="https://little-lemon.vercel.app/"',
    );
  });

  it('declares the image size, alternative text and a large Twitter card', () => {
    expect(rendered).toContain('<meta property="og:image:width" content="1200"');
    expect(rendered).toContain('<meta property="og:image:height" content="630"');
    expect(rendered).toContain('property="og:image:alt"');
    expect(rendered).toContain('<meta name="twitter:card" content="summary_large_image"');
    expect(rendered).toContain(
      '<meta name="twitter:image" content="https://little-lemon.vercel.app/og-image.png"',
    );
  });

  it('ships a web app manifest that reuses the brand icon and colours', () => {
    expect(INDEX_HTML).toContain('<link rel="manifest" href="/site.webmanifest"');
    expect(MANIFEST.name).toMatch(/little lemon/i);
    expect(MANIFEST.theme_color).toBe('#495e57');
    expect(MANIFEST.icons[0].src).toBe('/favicon.svg');
  });
});
