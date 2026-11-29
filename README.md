# Little Lemon — Table Booking App

A complete front-end implementation of the **Little Lemon restaurant table-booking experience**,
built as the capstone project for the [Meta Front-End Developer Professional Certificate].

The app ships a marketing home page (hero, weekly specials, guest reviews, restaurant story) and a
fully validated reservation flow that talks to a simulated booking API, shows a confirmation screen,
and includes an automated test suite.

---

## Table of contents

1. [Features](#features)
2. [Metadata and social previews](#metadata-and-social-previews)
3. [Tech stack](#tech-stack)
4. [Getting started](#getting-started)
5. [Available scripts](#available-scripts)
6. [Project structure](#project-structure)
7. [How the booking flow works](#how-the-booking-flow-works)
8. [Validation rules](#validation-rules)
9. [Accessibility](#accessibility)
10. [Responsive design](#responsive-design)
11. [Testing](#testing)
12. [Capstone rubric mapping](#capstone-rubric-mapping)
13. [Known limitations](#known-limitations)
14. [License](#license)

---

## Features

### Home page

- **Header** with the Little Lemon wordmark, a disclosure-style mobile menu button
  (`aria-expanded` / `aria-controls`, closes on Escape, on link activation and on any route change)
  and a `NavLink`-driven menu that marks the current page with `aria-current="page"`.
- **Hero** with the brand statement, the main "Reserve a table" call to action, opening hours and an
  optimised SVG illustration.
- **This week's specials** — a three-card menu with prices, descriptions and accessible "order a
  delivery" links.
- **Guest reviews** — star ratings exposed as text for assistive technology, not colour or glyphs only.
- **About** — the restaurant story plus lunch and dinner service hours.
- **Footer** — doormat navigation, contact details in an `<address>`, and social links that announce
  that they open in a new tab.

### Booking page (`/reservations`)

- Date picker constrained to a **90-day booking window** (`min`/`max` attributes plus server-side style
  validation, so hand-edited HTML cannot slip through).
- **Time slot dropdown fed by the availability API.** Slot state lives in a `useReducer` reducer
  (`UPDATE_TIMES`) and is refreshed whenever the guest changes the date; changing the date clears the
  previously selected time because availability is per day.
- Guest count, occasion (optional), first name, last name, email and free-text special requests
  (optional, 200 characters with a live counter).
- **Inline validation** after a field is blurred, a **GOV.UK-style error summary** after a failed
  submit (focused, announced with `role="alert"`, every message links to its field) and
  field-level `aria-invalid` + `aria-describedby` wiring.
- **Asynchronous submit** with a busy state ("Checking availability…"), a friendly recovery message
  when the API declines, and a network-error branch.
- **Confirmation screen** with a human-readable reference (`LL-20261224-1930`), date/time/guest
  details, "what happens next" guidance, a cancel action and a "Book another table" restart that
  resets the form.
- A "Good to know" aside (opening hours, cancellation policy, phone fallback for large parties).
- **The confirmation is a real route** (`/reservations/confirmed`). The accepted booking is written
  to `sessionStorage`, so a refresh, a bookmark or the back/forward buttons keep showing it; the
  record is cleared by "Book another table" and after a cancellation, and the route redirects to the
  form when there is nothing to show.
- **Recoverable availability**: when `fetchAPI` throws, an alert banner with a "Try loading the
  times again" button retries the same date, so the guest keeps everything they typed.
- A polite live region announces the refreshed slots ("6 times available on Sunday, November 29,
  2026."), which helps screen-reader users notice that the date change worked.

### Developer experience

- Vite dev server with HMR and a production build.
- ESLint (flat config) with `eslint-plugin-react-hooks`.
- Vitest + React Testing Library + jest-dom + user-event, with V8 coverage.
- PropTypes on every component that accepts props.
- Per-route `document.title` updates.
- Open Graph / Twitter metadata, `robots.txt` and a web app manifest (see the metadata section).

---

## Metadata and social previews

`index.html` carries everything a shared link needs: a description, an author, the canonical URL,
Open Graph tags (`og:type`, `og:site_name`, `og:title`, `og:description`, `og:url`, `og:image` plus
`width`/`height`/`alt`) and Twitter `summary_large_image` tags. `public/robots.txt` and
`public/site.webmanifest` complete the document shell.

`og:url` and `og:image` must be **absolute**, but the deployment URL is not known while the markup
is written. The document therefore uses a `%SITE_URL%` placeholder that a small Vite plugin
(`little-lemon:site-url` in `vite.config.js`) fills in for both `vite dev` and `vite build`:

```bash
# .env.local (or the environment of the hosting provider / CI job)
VITE_SITE_URL=https://your-deployment.example
```

- `src/utils/siteUrl.js` normalises the value: it adds `https://` when the scheme is missing, trims a
  trailing slash, keeps a sub-path for project pages, and rejects anything that is not http(s). When
  the variable is missing it falls back to `http://localhost:5173` and `npm run build` prints a
  warning, so a half-configured preview cannot ship silently.
- `public/og-image.png` is a 1200x630 card (matching `og:image:width` / `og:image:height`). Its source
  is `tools/og-image.html`; regenerate it with `chrome --headless --hide-scrollbars
  --window-size=1200,630 --screenshot=public/og-image.png tools/og-image.html`.
- The tags are static and shared by every route, because the app is a client-rendered SPA (see
  *Known limitations*).

---

## Tech stack

| Area | Choice |
| --- | --- |
| UI library | React 19 (function components + hooks only) |
| Routing | React Router 7 (`BrowserRouter`, layout route with `Outlet`) |
| Build tool | Vite 7 |
| Styling | CSS Modules + global CSS custom properties (no CSS framework) |
| Icons/illustrations | Hand-written SVG assets in `src/assets` |
| Runtime type hints | `prop-types` |
| Tests | Vitest 5, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `jsdom` |
| Linting | ESLint 10 flat config |
| Language | JavaScript (ES modules), no TypeScript |

### A note about `rollup` in `devDependencies`

`package.json` contains:

```json
"rollup": "npm:@rollup/wasm-node@^4.68.9"
```

This is an **npm alias** that installs the WebAssembly build of Rollup in place of the native binary.
The native Rollup binaries were blocked by a Windows Defender Application Control policy on the
development machine, and the WASM build produces identical output. `package-lock.json` records the
alias, so a fresh `npm ci` reproduces the same tree (verified from a clean directory). If you prefer
the native binaries, replace that line with a normal `rollup` dependency and reinstall.

---

## Getting started

### Requirements

- Node.js **20.19+** (tested with Node 26) — see `engines` in `package.json`
- npm 10+ (tested with npm 11)

### Install and run

```bash
npm install
npm start
```

Vite serves the app at <http://localhost:3000> (the port is pinned in `vite.config.js`).

### Production build

```bash
npm run build     # writes dist/
npm run preview   # serves dist/ locally
```

Because the app uses `BrowserRouter`, a static host must rewrite unknown paths to `index.html`
(for example a `/* -> /index.html` rule on Netlify/Vercel, or `try_files $uri /index.html` on Nginx).

---

## Available scripts

| Script | What it does |
| --- | --- |
| `npm start` / `npm run dev` | Start the Vite dev server on port 3000 |
| `npm run build` | Type-free production build into `dist/` |
| `npm run preview` | Serve the built `dist/` folder |
| `npm test` | Run every Vitest suite once (jsdom environment) |
| `npm run test:watch` | Vitest in watch mode |
| `npm run test:coverage` | Vitest run + V8 coverage (text, HTML, lcov in `coverage/`) |
| `npm run lint` | ESLint over the whole repository |

---

## Project structure

```text
meta-portfolio-project/
  index.html                  # HTML shell: meta tags, social previews, fonts, #root
  vite.config.js              # Vite + Vitest config + the site-url plugin
  .env.example                # VITE_SITE_URL template (canonical + social URLs)
  eslint.config.js            # ESLint flat config
  tools/
    og-image.html             # Source of public/og-image.png (1200x630 card)
  public/
    favicon.svg
    og-image.png              # Social preview card used by og:image / twitter:image
    robots.txt
    site.webmanifest          # PWA manifest (name, colours, icon)
  src/
    main.jsx                  # Entry point: StrictMode + BrowserRouter
    App.jsx                   # Route table (layout route + 4 pages)
    setupTests.js             # jest-dom matchers + cleanup
    assets/                   # 6 hand-written SVG illustrations
    components/
      Layout/                 # Skip link, header, <main>, footer
      Header/                 # Brand + responsive menu button (+ test)
      Nav/                    # Main navigation (NavLink, aria-current)
      Hero/                   # Home hero section
      Specials/               # Weekly specials cards
      Testimonials/           # Guest reviews
      About/                  # Restaurant story + opening hours
      Footer/                 # Doormat navigation, contact, socials
      BookingForm/            # Booking form and its validation UI (+ test)
      ConfirmedBooking/       # Success screen with the cancel action
      ErrorSummary/           # GOV.UK-style error summary
      FormField/              # Label/hint/error plumbing for every control
      AvailabilityError/      # Alert banner with a retry button (+ test)
    hooks/
      useAvailableTimes.js    # useReducer slot state, date tracking, reload (+ test)
      useDocumentTitle.js     # Per-route document.title
    pages/
      Home.jsx
      BookingPage.jsx         # Availability + submit (+ test)
      ConfirmedBookingPage.jsx # /reservations/confirmed route (+ test)
      NotFound.jsx
    styles/
      variables.css           # Design tokens (colour, spacing, typography)
      global.css              # Reset, app shell, typography, buttons, utilities
    utils/
      validation.js           # Pure validators, date/time helpers (+ test)
      bookingAPI.js           # fetchAPI / submitAPI / cancelAPI (+ test)
      bookingStorage.js       # sessionStorage record for the confirmation (+ test)
      siteUrl.js              # Canonical/social URL normalisation (+ test)
```

Every component folder keeps its JSX and its CSS module together; pages own data and pass it down to
presentational components.

---

## How the booking flow works

```text
/reservations  (BookingPage)
  useAvailableTimes(initialDate)  -> { availableTimes, changeDate, reload, date, error }
    useReducer(updateTimes, initializeTimes)  -> fetchAPI(date)
  BookingForm
    local state: values, touched, submitAttempted, isSubmitting, submitError
    validateBooking(values, { availableTimes, today })   (runs every render)
    onSubmit(toBookingPayload(values))
  submitAPI(payload) accepted
    -> saveBooking(payload)     (sessionStorage, key little-lemon:last-booking)
    -> navigate("/reservations/confirmed")

/reservations/confirmed  (ConfirmedBookingPage)
  loadBooking()  -> ConfirmedBooking   [or <Navigate to="/reservations" replace> when empty]
```

### Who owns what

- **`BookingPage`** owns the two things a form cannot own itself: the slot list (reducer driven by the
  selected date, with a `reload` retry) and the `submitAPI` call. On success it stores the payload and
  navigates to `/reservations/confirmed`.
- **`ConfirmedBookingPage`** reads that stored record and renders `ConfirmedBooking`; an empty record
  (shared link, or after "Book another table") redirects to the form with `<Navigate replace>`.
- **`AvailabilityError`** sits above the form when the slot request fails. `BookingPage` also passes
  `availabilityFailed` to `BookingForm`, so a failed request never claims the day is fully booked: the
  time select reads "Times unavailable" and the "no tables left" notice stays hidden until a retry
  actually returns an empty list.
- **`utils/bookingStorage.js`** owns the `sessionStorage` record: versioned, validated on read, and
  silent when the browser blocks storage.
- **`BookingForm`** owns the field values, which fields the guest has visited, whether a submit has
  been attempted, and the request lifecycle.
- **`utils/validation.js`** owns every rule as a pure function, so the rules can be unit tested and
  reused by reducers, tests and future back ends.
- **`utils/bookingAPI.js`** simulates the endpoints the capstone would call:
  `fetchAPI(date)` → `string[]`, `submitAPI(payload)` → `Promise<boolean>`,
  `cancelAPI()` → `Promise<boolean>`.

### The reducer

`useAvailableTimes` exposes two pure functions that mirror the course material:

| Function | Purpose |
| --- | --- |
| `initializeTimes(date, api)` | Returns the slots for the date; never `undefined`, and returns `[]` if the API throws. |
| `updateTimes(state, action)` | Handles `{ type: 'UPDATE_TIMES', times }`; unknown actions return the current state so an accidental dispatch cannot empty the dropdown. |

`changeDate(date)` re-queries the API, dispatches the new list, remembers the date and clears/sets the
load error. `reload()` re-runs the last request, which powers the "Try loading the times again" button
instead of forcing a full page refresh. The hook is injectable (`useAvailableTimes(date, api)`), which
is how the tests drive it without mocking modules.

### Simulated availability

`fetchAPI` is deterministic: the date string is hashed (FNV-1a) and used to seed a `mulberry32` PRNG,
so the same date always returns the same slots. That keeps the UI stable across re-renders and makes
the tests meaningful. The rule set is:

- service runs **5:00 PM – 10:00 PM** in 30-minute slots (11 slots per day);
- malformed dates, past dates and dates beyond the 90-day window return `[]`;
- **same-day bookings** need at least **one hour of lead time**, so a slot that is about to start or
  already underway is removed;
- roughly two thirds of the remaining slots are open on any given day.

`submitAPI` resolves after a short simulated latency and returns `true` when `date`, `time` and
`email` are present, which is what the form already guarantees; `cancelAPI` always confirms.

### Payload

`toBookingPayload` trims the names and the special request, lowercases the email and casts `guests`
to a number before the API call, so the confirmation screen can render a clean summary:

```js
{
  firstName: 'Taylor',
  lastName: 'Reid',
  email: 'taylor@example.com',
  date: '2026-12-24',
  time: '19:00',
  guests: 2,
  occasion: 'birthday',
  specialRequest: 'Window table please.'
}
```

---

## Validation rules

All rules live in `src/utils/validation.js` and return `null` or a human-readable message.

| Field | Rules |
| --- | --- |
| First name / Last name | Required, 2–50 characters, letters, spaces, apostrophes and hyphens only (Unicode letters allowed). |
| Email | Required, must look like `name@domain.tld` (no spaces, at least a two-letter TLD). |
| Date | Required, a real calendar date (`2026-02-31` is rejected), not in the past, and at most **90 days** ahead. |
| Time | Required and it must still be in the current availability list (guards against a slot disappearing while the form is open). |
| Guests | Required, whole number, **1–10**; larger parties are pointed to the phone number. |
| Occasion | Optional; when present it must be one of the listed occasions. |
| Special requests | Optional; **200 characters** maximum (also enforced by `maxLength`). |

Dates are formatted with local-time helpers (`toISODate`) instead of `toISOString()`, so guests east or
west of Greenwich never see the day shift by one.

### When messages appear

- A field's message appears **after that field is blurred**, or after the first submit attempt.
- A failed submit reveals **all** messages, renders the error summary and moves focus to it.
- The submit button is **never disabled for validation reasons**. Disabling it would leave keyboard and
  screen-reader users with no way to discover what is wrong; the button only enters a disabled busy
  state while the request is in flight.

---

## Accessibility

Targeted at WCAG 2.1 AA. Highlights:

- **Skip link** ("Skip to main content") is the first focusable element and targets
  `<main id="main-content" tabIndex={-1}>`.
- **Landmarks**: one `<header>`, one labelled `<nav aria-label="Main">`, one `<main>`, one `<footer>`,
  plus labelled navs/asides on the booking page.
- **Headings** are ordered and unique per page; every route sets a descriptive `document.title`
  (`"Reserve a table | Little Lemon"`).
- **Focus management**: the error summary receives focus after a failed submit, the confirmation
  heading receives focus after a successful booking, and `<main>` receives focus after a route change
  so screen-reader users do not stay at the old scroll position. When a page needs a more specific
  target it marks it with `data-autofocus` (the confirmation heading does), and `Layout` focuses that
  element instead of `<main>`.
- **Forms**: every control has a real `<label htmlFor>`; required fields expose `required` and
  `aria-required`; hints and errors are wired through `aria-describedby` and `aria-invalid`; optional
  fields say "(optional)" in the label itself.
- **Announcements**: `role="alert"` for the error summary and submit failures, `role="status"` for the
  "sending…" message, the "no tables left" notice and the cancellation result.
- The refreshed availability is announced through a polite live region ("6 times available on..."),
  and a failed availability request uses `role="alert"` with a keyboard-reachable retry button.
- **Disclosure menu** uses `aria-expanded` + `aria-controls` on the button and closes on `Escape`,
  which is the expected keyboard behaviour.
- **Colour and motion**: text/background pairs meet contrast targets, focus styles are visible, and all
  transitions are disabled under `prefers-reduced-motion: reduce`.
- **Images**: meaningful images have descriptive `alt` text; decorative ones use `alt=""` (the header
  logo is decorative because the adjacent wordmark already names the restaurant, while the footer logo
  carries `alt="Little Lemon"` because that column has no wordmark).
- Star ratings are announced as "Rated 4 out of 5 stars" while the star glyphs are `aria-hidden`.

---

## Responsive design

Mobile-first CSS with a single breakpoint system (`48rem` / `64rem`) driven by tokens in
`styles/variables.css`:

- the header collapses into a disclosure menu below 48rem and shows the full navigation above it;
- specials go from one column to two (48rem) and three (64rem); reviews go from one to two (40rem)
  to four (64rem);
- the booking page stacks the form and the "Good to know" aside below 64rem, then places them side by side;
- the date/time/guest/occasion controls move from one column to two at 48rem;
- buttons have a 3rem (48 px) minimum height, so touch targets stay comfortable;
- display sizes use `clamp()` so headings scale with the viewport instead of jumping at breakpoints.

---

## Testing

```bash
npm test              # all 148 tests, single run
npm run test:watch    # interactive watch mode
npm run test:coverage # same run + V8 coverage report in coverage/
```

Narrowing a run (everything after `--` is forwarded to Vitest):

```bash
npm test -- src/utils/validation.test.js   # one file -> 49 tests
npm test -- -t "error summary"             # only tests whose name matches
npm test -- --reporter=verbose             # one line per test
```

The suite runs in `jsdom` with `@testing-library/react`, `@testing-library/jest-dom` and
`@testing-library/user-event`. Nothing is mocked at module level: the reducer and the fake API accept
an injected implementation, so the tests exercise the real code paths.

> **Windows note.** Run the suite from a path that starts with an uppercase drive letter (`E:\...`,
> not `e:\...`). In Vitest 5 a lowercase drive letter makes the module runner load a second copy of
> itself, and every suite fails with `Error: Vitest failed to find the current suite` before a single
> test runs ([vitest-dev/vitest#10692](https://github.com/vitest-dev/vitest/issues/10692)). The project
> code is not involved.

| Test file | Tests | What it covers |
| --- | --- | --- |
| `src/utils/validation.test.js` | 49 cases | Local date formatting/parsing (including `2026-02-31`), the 90-day window, name/email/date/time/guest rules, optional fields, whole-form validation and payload normalisation. |
| `src/utils/bookingAPI.test.js` | 21 cases | Slot grid shape, deterministic per-date availability, malformed/past/out-of-window dates, same-day lead time, closing time, `submitAPI` accept/reject paths and `cancelAPI`. |
| `src/hooks/useAvailableTimes.test.js` | 14 cases | `initializeTimes` (injected API, default API, throwing API), `updateTimes` reducer (replace, empty, unknown action), and the hook (initial load, date change, date tracking, error handling, error recovery, retry with `reload`). |
| `src/components/BookingForm/BookingForm.test.jsx` | 15 cases | Label association, slot options, `min`/`max` date bounds, empty submit → focused error summary with links, blur validation, quiet untouched fields, successful payload, busy state, API rejection, date change clearing the time, no-availability notice, failed-availability wording, character counter. |
| `src/components/Header/Header.test.jsx` | 6 cases | Labelled navigation landmark, accessible logo link, `aria-current`, `aria-expanded`/`aria-controls` toggle, Escape-to-close, close on navigation. |
| `src/pages/BookingPage.test.jsx` | 7 cases | Form rendering with an accessible name, slot refresh on date change, submit → confirmation (focus, reference, details), "Book another table" reset, cancel action, staying on the form when invalid. |
| `src/App.test.jsx` | 8 cases | Route rendering (home, reservations, 404, confirmation redirect), skip link target, header navigation, per-route `document.title`, and focus moving to the confirmation heading through the real layout. |
| `src/utils/bookingStorage.test.js` | 9 cases | Save/load/clear round trip, namespaced key, corrupted JSON, version mismatch, incomplete records, and a browser that throws when storage is accessed. |
| `src/utils/siteUrl.test.js` | 11 cases | URL normalisation (missing scheme, trailing slash, sub-path, non-http input), placeholder replacement, and the social / manifest metadata that ships in `index.html`. |
| `src/pages/ConfirmedBookingPage.test.jsx` | 6 cases | Redirect without a stored booking, stored details, survival across a remount, document title, and Book another table / cancel clearing the record. |
| `src/components/AvailabilityError/AvailabilityError.test.jsx` | 2 cases | The alert announcement and the retry callback. |

Latest coverage run (`npm run test:coverage`):

```text
All files  |  % Stmts 96.75  |  % Branch 89.49  |  % Funcs 100  |  % Lines 97.02
```

The uncovered lines are defensive branches: blocked storage, a malformed `VITE_SITE_URL`, the cancel-error path and a couple of optional-prop checks.

The build and the suite were also verified from a clean directory (`npm ci` → `npm run build` →
`npm test`), which confirms the lockfile is enough to reproduce the project.

---

## Capstone rubric mapping

| # | Requirement | Where to look |
| --- | --- | --- |
| 1 | App built with React (function components + hooks) | `src/main.jsx`, `src/App.jsx`, every file in `src/components`, `src/hooks`, `src/pages` |
| 2 | Header and hero section | `src/components/Header`, `src/components/Hero`, rendered by `src/pages/Home.jsx` |
| 3 | "Booking a table" form with date, time, number of guests and occasion | `src/components/BookingForm/BookingForm.jsx` |
| 4 | Booking state managed with `useState` / `useReducer` (+ `useEffect` where needed) | `src/components/BookingForm` (form state), `src/hooks/useAvailableTimes.js` (`useReducer`), `src/hooks/useDocumentTitle.js`, `src/components/Layout/Layout.jsx` (`useEffect`) |
| 5 | Client-side validation with accessible error messages | `src/utils/validation.js`, `src/components/ErrorSummary`, `src/components/FormField` |
| 6 | Availability API integration that refreshes when the date changes | `src/utils/bookingAPI.js` (`fetchAPI`), `src/hooks/useAvailableTimes.js` |
| 7 | Booking submitted to an API and a confirmation shown on success | `src/utils/bookingAPI.js` (`submitAPI`), `src/pages/BookingPage.jsx`, `src/utils/bookingStorage.js`, `src/pages/ConfirmedBookingPage.jsx`, `src/components/ConfirmedBooking/ConfirmedBooking.jsx` |
| 8 | Unit tests for the validation logic and the booking state | `src/utils/validation.test.js`, `src/hooks/useAvailableTimes.test.js`, `src/utils/bookingAPI.test.js`, plus component and page tests |
| 9 | Styled, responsive and accessible UI | `src/styles/*.css`, the `*.module.css` next to each component, the accessibility notes above |

Screenshots for the submission can be taken from `/` (header + hero + specials) and
`/reservations` (form with the error summary visible and the confirmation screen).

---

## Known limitations

- **No back end.** `fetchAPI`, `submitAPI` and `cancelAPI` are simulated in the browser. The accepted
  booking only lives in `sessionStorage`, so the confirmation survives a reload of that tab but not a
  new tab, another device or a cleared session; the "confirmation email" is described in the UI only.
  Swapping in a real API means replacing the three functions in `utils/bookingAPI.js` and the record
  helper in `utils/bookingStorage.js`.
- **The social tags are static.** `og:title` / `og:description` describe the restaurant, not the current
  route; per-route previews would need server-side rendering or a prerender step.
- **Availability is synthetic.** Slots are derived from a hash of the date, not from a reservation
  database, and the 15-minute hold and cancellation policies are copy only.
- **The mobile menu is a disclosure, not a modal.** It does not trap focus or lock scrolling, and it is
  visually hidden by CSS rather than unmounted, which is fine for a three-link menu but would not suit
  a large navigation tree.
- **No i18n.** Copy is English-only and dates are formatted with the `en-US` locale.
- **The Google Fonts stylesheet is loaded from a CDN.** Self-hosting the two fonts would remove that
  external request if the app needs to work offline.
- **The `rollup` → `@rollup/wasm-node` alias** exists for the environment described above; it is a
  drop-in replacement, but it is worth knowing about if you audit `package.json`.

---

## License

[MIT](./LICENSE) — the illustrations, copy and code were written for this capstone project.

[//]: # (Meta Front-End Developer Professional Certificate capstone — Little Lemon table booking app.)
