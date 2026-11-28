import { useCallback, useState } from 'react';
import BookingForm from '../components/BookingForm/BookingForm.jsx';
import ConfirmedBooking from '../components/ConfirmedBooking/ConfirmedBooking.jsx';
import useAvailableTimes from '../hooks/useAvailableTimes.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { submitAPI } from '../utils/bookingAPI.js';
import { PHONE_NUMBER, toISODate } from '../utils/validation.js';
import styles from './BookingPage.module.css';

/**
 * The reservation page.
 *
 * It owns the two pieces of state the form cannot own itself:
 * - the available slots (a reducer driven by the selected date, so the list is
 *   refreshed through `fetchAPI` whenever the guest picks another day);
 * - the confirmed booking, which replaces the form with the success screen.
 */
export default function BookingPage() {
  const [initialDate] = useState(() => toISODate());
  const { availableTimes, changeDate, error: loadError } = useAvailableTimes(initialDate);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useDocumentTitle(confirmedBooking ? 'Booking confirmed' : 'Reserve a table');

  const handleSubmit = useCallback(async (payload) => {
    const accepted = await submitAPI(payload);
    if (accepted) {
      setConfirmedBooking(payload);
    }
    return accepted;
  }, []);

  const handleBookAnother = useCallback(() => {
    setConfirmedBooking(null);
    changeDate(initialDate);
  }, [changeDate, initialDate]);

  if (confirmedBooking) {
    return <ConfirmedBooking booking={confirmedBooking} onBookAnother={handleBookAnother} />;
  }

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.layout}>
        <div className={styles.main}>
          <header className={styles.intro}>
            <p className={styles.eyebrow}>Reservations</p>
            <h1 id="booking-form-heading" className={styles.heading}>
              Reserve a table
            </h1>
            <p className={styles.lead}>
              Book online in under a minute. Choose a date to see the tables still open that
              evening &mdash; we will email your confirmation straight away.
            </p>
          </header>

          {loadError ? (
            <p className={styles.loadError} role="alert">
              {loadError}
            </p>
          ) : null}

          <BookingForm
            availableTimes={availableTimes}
            initialDate={initialDate}
            onDateChange={changeDate}
            onSubmit={handleSubmit}
            headingId="booking-form-heading"
          />
        </div>

        <aside className={styles.aside} aria-labelledby="booking-help-heading">
          <h2 id="booking-help-heading" className={styles.asideHeading}>
            Good to know
          </h2>
          <ul className={styles.asideList}>
            <li>Dinner is served daily from 5:00 PM to 10:00 PM.</li>
            <li>Lunch service runs Tuesday to Sunday, 12:00 PM to 3:00 PM.</li>
            <li>We hold reserved tables for 15 minutes.</li>
            <li>Parties larger than 10 guests: please call the restaurant.</li>
            <li>Free cancellation up to 2 hours before your reservation.</li>
          </ul>
          <p className={styles.phone}>
            Prefer to talk?{' '}
            <a href="tel:+13125550198">Call {PHONE_NUMBER}</a>
          </p>
        </aside>
      </div>
    </div>
  );
}
