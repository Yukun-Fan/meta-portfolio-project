import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import BookingPage from './BookingPage.jsx';
import ConfirmedBookingPage from './ConfirmedBookingPage.jsx';
import { bookingReference } from '../components/ConfirmedBooking/ConfirmedBooking.jsx';
import { loadBooking, saveBooking } from '../utils/bookingStorage.js';
import { formatDateLabel, formatTimeLabel } from '../utils/validation.js';

const BOOKING = {
  firstName: 'Taylor',
  lastName: 'Reid',
  email: 'taylor@example.com',
  date: '2030-06-15',
  time: '19:30',
  guests: 4,
  occasion: 'anniversary',
  specialRequest: 'A quiet corner, please.',
};

function renderConfirmedRoute() {
  const user = userEvent.setup();

  render(
    <MemoryRouter initialEntries={['/reservations/confirmed']}>
      <Routes>
        <Route path="/reservations" element={<BookingPage />} />
        <Route path="/reservations/confirmed" element={<ConfirmedBookingPage />} />
      </Routes>
    </MemoryRouter>,
  );

  return user;
}

describe('ConfirmedBookingPage', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it('sends the guest back to the form when there is no stored booking', async () => {
    renderConfirmedRoute();

    expect(
      await screen.findByRole('heading', { level: 1, name: /reserve a table/i }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /your table is confirmed/i })).toBeNull();
  });

  it('renders a stored booking, including its reference and details', () => {
    saveBooking(BOOKING);
    renderConfirmedRoute();

    expect(screen.getByRole('heading', { level: 1, name: /your table is confirmed/i })).toHaveFocus();
    expect(screen.getByText(formatDateLabel(BOOKING.date))).toBeInTheDocument();
    expect(screen.getByText(formatTimeLabel(BOOKING.time))).toBeInTheDocument();
    expect(screen.getByText(bookingReference(BOOKING))).toBeInTheDocument();
    expect(screen.getByText('taylor@example.com')).toBeInTheDocument();
    expect(screen.getByText('A quiet corner, please.')).toBeInTheDocument();
  });

  it('keeps the confirmation reachable after a reload', () => {
    saveBooking(BOOKING);
    const { unmount } = render(
      <MemoryRouter initialEntries={['/reservations/confirmed']}>
        <Routes>
          <Route path="/reservations" element={<BookingPage />} />
          <Route path="/reservations/confirmed" element={<ConfirmedBookingPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText(bookingReference(BOOKING))).toBeInTheDocument();

    // A reload remounts the tree; the booking is served from sessionStorage.
    unmount();
    renderConfirmedRoute();

    expect(screen.getByText(bookingReference(BOOKING))).toBeInTheDocument();
  });

  it('sets a descriptive document title', () => {
    saveBooking(BOOKING);
    renderConfirmedRoute();

    expect(document.title).toBe('Booking confirmed | Little Lemon');
  });

  it('forgets the booking when the guest starts another reservation', async () => {
    saveBooking(BOOKING);
    const user = renderConfirmedRoute();

    await user.click(screen.getByRole('button', { name: /book another table/i }));

    expect(
      await screen.findByRole('heading', { level: 1, name: /reserve a table/i }),
    ).toBeInTheDocument();
    expect(loadBooking()).toBeNull();
  });

  it('clears the stored booking once the reservation is cancelled', async () => {
    saveBooking(BOOKING);
    const user = renderConfirmedRoute();

    await user.click(screen.getByRole('button', { name: /cancel this reservation/i }));

    expect(await screen.findByText(/your reservation has been cancelled/i)).toBeInTheDocument();
    expect(loadBooking()).toBeNull();
  });
});
