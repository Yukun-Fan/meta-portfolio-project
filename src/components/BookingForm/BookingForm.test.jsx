import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import BookingForm, { FIELD_IDS } from './BookingForm.jsx';
import { addDays, formatDateLabel, maxBookingDate, toISODate } from '../../utils/validation.js';

const FUTURE_DATE = toISODate(addDays(new Date(), 7));
const OTHER_DATE = toISODate(addDays(new Date(), 9));
const TIMES = ['18:00', '19:00', '20:30'];

function renderForm(props = {}) {
  const onSubmit = props.onSubmit ?? vi.fn().mockResolvedValue(true);
  const onDateChange = props.onDateChange ?? vi.fn();

  const utils = render(
    <BookingForm
      availableTimes={TIMES}
      initialDate={FUTURE_DATE}
      onSubmit={onSubmit}
      onDateChange={onDateChange}
      {...props}
    />,
  );

  return { ...utils, onSubmit, onDateChange };
}

const submitButton = () => screen.getByRole('button', { name: /reservation|availability/i });

/** Fills the form with valid data (guests defaults to 2). */
async function fillValidDetails(user) {
  await user.type(screen.getByLabelText(/first name/i), 'Taylor');
  await user.type(screen.getByLabelText(/last name/i), 'Reid');
  await user.type(screen.getByLabelText(/email/i), 'Taylor@Example.com');
  fireEvent.change(screen.getByLabelText(/choose time/i), { target: { value: '19:00' } });
}

describe('BookingForm', () => {
  it('renders every field with an accessible label', () => {
    renderForm();

    expect(screen.getByLabelText(/choose date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/choose time/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/number of guests/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/occasion/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/special requests/i)).toBeInTheDocument();
  });

  it('lists the available times as readable options', () => {
    renderForm();

    expect(screen.getByRole('option', { name: '7:00 PM' })).toHaveValue('19:00');
    expect(screen.getByRole('option', { name: 'Select a time' })).toBeInTheDocument();
  });

  it('constrains the date input to the booking window', () => {
    renderForm();

    const dateInput = screen.getByLabelText(/choose date/i);
    expect(dateInput).toHaveAttribute('min', toISODate(new Date()));
    expect(dateInput).toHaveAttribute('max', maxBookingDate(new Date()));
  });

  it('blocks an empty submit, focuses the error summary and announces every message', async () => {
    const user = userEvent.setup();
    const { onSubmit } = renderForm();

    await user.click(submitButton());

    const summary = await screen.findByRole('alert');
    expect(summary).toHaveTextContent(/there is a problem with your reservation/i);
    expect(summary).toHaveFocus();
    expect(onSubmit).not.toHaveBeenCalled();

    expect(screen.getByLabelText(/first name/i)).toBeInvalid();
    expect(screen.getByLabelText(/email/i)).toBeInvalid();
    expect(screen.getByRole('link', { name: /first name: please enter your first name/i })).toHaveAttribute(
      'href',
      `#${FIELD_IDS.firstName}`,
    );
    expect(screen.getByRole('link', { name: /time: please choose a time/i })).toHaveAttribute(
      'href',
      `#${FIELD_IDS.time}`,
    );
  });

  it('validates a field once the guest leaves it', async () => {
    const user = userEvent.setup();
    renderForm();

    const email = screen.getByLabelText(/email/i);
    await user.type(email, 'not-an-email');
    await user.tab();

    expect(await screen.findByText(/enter a valid email address/i)).toBeInTheDocument();
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(email).toHaveAccessibleDescription(/enter a valid email address/i);
  });

  it('stays quiet about a field the guest has not touched yet', () => {
    renderForm();

    expect(screen.queryByText(/please enter your first name/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('submits a normalised payload when every field is valid', async () => {
    const user = userEvent.setup();
    const { onSubmit } = renderForm();

    await fillValidDetails(user);
    await user.click(submitButton());

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith({
      firstName: 'Taylor',
      lastName: 'Reid',
      email: 'taylor@example.com',
      date: FUTURE_DATE,
      time: '19:00',
      guests: 2,
      occasion: '',
      specialRequest: '',
    });
  });

  it('disables the submit button and reports progress while the API call runs', async () => {
    const user = userEvent.setup();
    let resolveSubmit;
    const onSubmit = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveSubmit = resolve;
        }),
    );
    renderForm({ onSubmit });

    await fillValidDetails(user);
    await user.click(submitButton());

    const button = screen.getByRole('button', { name: /checking availability/i });
    expect(button).toBeDisabled();

    resolveSubmit(true);
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /make your reservation/i })).toBeEnabled(),
    );
  });

  it('surfaces a friendly message when the API rejects the reservation', async () => {
    const user = userEvent.setup();
    renderForm({ onSubmit: vi.fn().mockResolvedValue(false) });

    await fillValidDetails(user);
    await user.click(submitButton());

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /we could not confirm your reservation/i,
    );
  });

  it('clears the chosen time when the date changes and tells the parent', async () => {
    const { onDateChange } = renderForm();

    fireEvent.change(screen.getByLabelText(/choose time/i), { target: { value: '19:00' } });
    expect(screen.getByLabelText(/choose time/i)).toHaveValue('19:00');

    fireEvent.change(screen.getByLabelText(/choose date/i), { target: { value: OTHER_DATE } });

    expect(onDateChange).toHaveBeenCalledWith(OTHER_DATE);
    expect(screen.getByLabelText(/choose time/i)).toHaveValue('');
  });

  it('explains that a fully booked day has no times left', async () => {
    const user = userEvent.setup();
    const { onSubmit } = renderForm({ availableTimes: [] });

    expect(screen.getByRole('option', { name: /no tables available/i })).toBeInTheDocument();
    expect(screen.getByText(/we have no tables left on/i)).toBeInTheDocument();

    await user.click(submitButton());
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('does not claim the day is fully booked when the availability request failed', () => {
    renderForm({ availableTimes: [], availabilityFailed: true });

    expect(screen.getByRole('option', { name: /times unavailable/i })).toBeInTheDocument();
    expect(screen.queryByText(/we have no tables left on/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/no tables available/i)).not.toBeInTheDocument();
  });

  it('counts the characters typed into the special requests box', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText(/special requests/i), 'Window');

    expect(screen.getByText(/^6\/200 characters/i)).toBeInTheDocument();
  });

  it('announces how many times are still open for the chosen day', () => {
    renderForm();

    expect(
      screen.getByText(`3 times available on ${formatDateLabel(FUTURE_DATE)}.`),
    ).toBeInTheDocument();
  });

  it('switches to the singular when only one time is left', () => {
    renderForm({ availableTimes: ['19:00'] });

    expect(screen.getByText(/^1 time available on/i)).toBeInTheDocument();
  });
});
