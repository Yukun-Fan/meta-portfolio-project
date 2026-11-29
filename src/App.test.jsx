import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import App from './App.jsx';
import { fetchAPI } from './utils/bookingAPI.js';
import { addDays, toISODate } from './utils/validation.js';

const BOOKING_DATE = (() => {
  for (let offset = 7; offset <= 14; offset += 1) {
    const iso = toISODate(addDays(new Date(), offset));
    if (fetchAPI(iso).length > 0) {
      return iso;
    }
  }
  throw new Error('No bookable date found inside the booking window.');
})();

function renderApp(initialPath = '/') {
  const user = userEvent.setup();

  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <App />
    </MemoryRouter>,
  );

  return user;
}

describe('App routing', () => {
  it('renders the home page sections at "/"', () => {
    renderApp('/');

    expect(screen.getByRole('heading', { level: 1, name: /little lemon/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /this week.s specials!/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /what our guests say/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /little lemon/i, level: 2 })).toBeInTheDocument();
  });

  it('renders the booking page at "/reservations"', () => {
    renderApp('/reservations');

    expect(screen.getByRole('heading', { level: 1, name: /reserve a table/i })).toBeInTheDocument();
  });

  it('sends a guest without a stored booking from the confirmation URL back to the form', () => {
    window.sessionStorage.clear();
    renderApp('/reservations/confirmed');

    expect(screen.getByRole('heading', { level: 1, name: /reserve a table/i })).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /your table is confirmed/i }),
    ).not.toBeInTheDocument();
  });

  it('shows the not-found page for an unknown route', () => {
    renderApp('/does-not-exist');

    expect(
      screen.getByRole('heading', { level: 1, name: /we could not find that page/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to home/i })).toBeInTheDocument();
  });

  it('offers a skip link as the first stop for keyboard users', () => {
    renderApp('/');

    const skipLink = screen.getByRole('link', { name: /skip to main content/i });
    expect(skipLink).toHaveAttribute('href', '#main-content');
    expect(document.getElementById('main-content')).toBeInTheDocument();
  });

  it('navigates between pages from the header', async () => {
    const user = renderApp('/');
    const nav = within(screen.getByRole('navigation', { name: /main/i }));

    await user.click(nav.getByRole('link', { name: 'Reservations' }));

    expect(
      screen.getByRole('heading', { level: 1, name: /reserve a table/i }),
    ).toBeInTheDocument();
    expect(nav.getByRole('link', { name: 'Reservations' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('takes the guest to the confirmation route and moves focus to its heading', async () => {
    window.sessionStorage.clear();
    const user = renderApp('/reservations');
    const [slot] = fetchAPI(BOOKING_DATE);

    fireEvent.change(screen.getByLabelText(/choose date/i), { target: { value: BOOKING_DATE } });
    fireEvent.change(screen.getByLabelText(/choose time/i), { target: { value: slot } });

    await user.type(screen.getByLabelText(/first name/i), 'Taylor');
    await user.type(screen.getByLabelText(/last name/i), 'Reid');
    await user.type(screen.getByLabelText(/email/i), 'taylor@example.com');
    await user.click(screen.getByRole('button', { name: /make your reservation/i }));

    const heading = await screen.findByRole('heading', { name: /your table is confirmed/i });
    expect(heading).toHaveFocus();
    expect(document.title).toBe('Booking confirmed | Little Lemon');
  });

  it('sets a descriptive document title per page', () => {
    renderApp('/reservations');

    expect(document.title).toBe('Reserve a table | Little Lemon');
  });
});
