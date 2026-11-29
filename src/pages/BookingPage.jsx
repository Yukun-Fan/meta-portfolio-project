import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AvailabilityError from '../components/AvailabilityError/AvailabilityError.jsx';
import BookingForm from '../components/BookingForm/BookingForm.jsx';
import useAvailableTimes from '../hooks/useAvailableTimes.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { submitAPI } from '../utils/bookingAPI.js';
import { saveBooking } from '../utils/bookingStorage.js';
import { PHONE_NUMBER, toISODate } from '../utils/validation.js';
import styles from './BookingPage.module.css';

/**
 * The reservation page.
 *
 * It owns the availability state (a reducer driven by the selected date, so the
 * slot list is refreshed through `fetchAPI` whenever the guest picks another
 * day) and it is the only place that talks to `submitAPI`. A successful booking
 * is persisted and handed over to `/reservations/confirmed`, which renders the
 * success screen from that record.
 */
export default function BookingPage() {
  const [initialDate] = useState(() => toISODate());
  const { availableTimes, changeDate, reload, error: loadError } = useAvailableTimes(initialDate);
  const navigate = useNavigate();

  useDocumentTitle('Reserve a table');

  const handleSubmit = useCallback(
    async (payload) => {
      const accepted = await submitAPI(payload);

      if (accepted) {
        saveBooking(payload);
        navigate('/reservations/confirmed');
      }

      return accepted;
    },
    [navigate],
  );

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

          {loadError ? <AvailabilityError message={loadError} onRetry={reload} /> : null}

          <BookingForm
            availableTimes={availableTimes}
            availabilityFailed={Boolean(loadError)}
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
