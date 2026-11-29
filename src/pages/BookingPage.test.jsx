import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import BookingPage from './BookingPage.jsx';
import ConfirmedBookingPage from './ConfirmedBookingPage.jsx';
import { bookingReference } from '../components/ConfirmedBooking/ConfirmedBooking.jsx';
import { fetchAPI } from '../utils/bookingAPI.js';
import { loadBooking } from '../utils/bookingStorage.js';
import { addDays, formatDateLabel, formatTimeLabel, toISODate } from '../utils/validation.js';

const BOOKING_DATE = (() => {
  for (let offset = 7; offset <= 14; offset += 1) {
    const iso = toISODate(addDays(new Date(), offset));
    if (fetchAPI(iso).length > 0) {
      return iso;
    }
  }
  throw new Error('No bookable date found inside the booking window.');
})();
const SLOTS = fetchAPI(BOOKING_DATE);

function renderPage() {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={['/reservations']}>
      <Routes>
        <Route path="/reservations" element={<BookingPage />} />
        <Route path="/reservations/confirmed" element={<ConfirmedBookingPage />} />
      </Routes>
    </MemoryRouter>,
  );
  return user;
}

/** Books the first available slot on `BOOKING_DATE`. */
async function completeReservation(user) {
  fireEvent.change(screen.getByLabelText(/choose date/i), { target: { value: BOOKING_DATE } });
  fireEvent.change(screen.getByLabelText(/choose time/i), { target: { value: SLOTS[0] } });

  await user.type(screen.getByLabelText(/first name/i), 'Taylor');
  await user.type(screen.getByLabelText(/last name/i), 'Reid');
  await user.type(screen.getByLabelText(/email/i), 'taylor@example.com');
  await user.click(screen.getByRole('button', { name: /make your reservation/i }));
}

describe('BookingPage', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it('offers the booking form with the page heading as its label', () => {
    renderPage();

    expect(screen.getByRole('heading', { level: 1, name: /reserve a table/i })).toBeInTheDocument();
    expect(screen.getByRole('form', { name: /reserve a table/i })).toBeInTheDocument();
    expect(screen.getByText(/good to know/i)).toBeInTheDocument();
  });

  it('refreshes the time slots when the guest picks another date', () => {
    renderPage();

    fireEvent.change(screen.getByLabelText(/choose date/i), { target: { value: BOOKING_DATE } });

    const timeSelect = screen.getByLabelText(/choose time/i);
    const options = Array.from(timeSelect.querySelectorAll('option')).map((option) => option.value);

    expect(options).toEqual(['', ...SLOTS]);
    expect(screen.getByRole('option', { name: formatTimeLabel(SLOTS[0]) })).toBeInTheDocument();
  });

  it('replaces the form with a confirmation once the API accepts the booking', async () => {
    const user = renderPage();

    await completeReservation(user);

    const heading = await screen.findByRole('heading', { name: /your table is confirmed/i });
    expect(heading).toHaveFocus();
    expect(screen.queryByTestId('booking-form')).not.toBeInTheDocument();

    expect(screen.getByText(formatDateLabel(BOOKING_DATE))).toBeInTheDocument();
    expect(screen.getByText(formatTimeLabel(SLOTS[0]))).toBeInTheDocument();
    expect(
      screen.getByText(bookingReference({ date: BOOKING_DATE, time: SLOTS[0] })),
    ).toBeInTheDocument();
    expect(screen.getByText('taylor@example.com')).toBeInTheDocument();
    expect(screen.getByText(/thank you, taylor reid/i)).toBeInTheDocument();
  });

  it('stores the confirmed booking for the current tab', async () => {
    const user = renderPage();

    await completeReservation(user);
    await screen.findByRole('heading', { name: /your table is confirmed/i });

    expect(loadBooking()).toMatchObject({
      firstName: 'Taylor',
      lastName: 'Reid',
      email: 'taylor@example.com',
      date: BOOKING_DATE,
      time: SLOTS[0],
      guests: 2,
    });
  });

  it('returns to an empty form when the guest books another table', async () => {
    const user = renderPage();

    await completeReservation(user);
    await screen.findByRole('heading', { name: /your table is confirmed/i });

    await user.click(screen.getByRole('button', { name: /book another table/i }));

    expect(
      await screen.findByRole('heading', { level: 1, name: /reserve a table/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/first name/i)).toHaveValue('');
    expect(screen.getByLabelText(/choose time/i)).toHaveValue('');
    expect(loadBooking()).toBeNull();
  });

  it('lets the guest cancel the reservation from the confirmation screen', async () => {
    const user = renderPage();

    await completeReservation(user);
    await screen.findByRole('heading', { name: /your table is confirmed/i });

    await user.click(screen.getByRole('button', { name: /cancel this reservation/i }));

    await waitFor(() =>
      expect(screen.getByText(/your reservation has been cancelled/i)).toBeInTheDocument(),
    );
    expect(
      screen.queryByRole('button', { name: /cancel this reservation/i }),
    ).not.toBeInTheDocument();
    expect(loadBooking()).toBeNull();
  });

  it('keeps the guest on the form when required details are missing', async () => {
    const user = renderPage();

    await user.click(screen.getByRole('button', { name: /make your reservation/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/there is a problem/i);
    expect(screen.getByTestId('booking-form')).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /your table is confirmed/i }),
    ).not.toBeInTheDocument();
    expect(loadBooking()).toBeNull();
  });
});
