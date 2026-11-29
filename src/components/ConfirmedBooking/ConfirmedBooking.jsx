import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { cancelAPI } from '../../utils/bookingAPI.js';
import { PHONE_NUMBER, formatDateLabel, formatTimeLabel } from '../../utils/validation.js';
import styles from './ConfirmedBooking.module.css';

/** `LL-20261224-1930` — stable, human readable reference for a booking. */
export function bookingReference(booking) {
  const datePart = String(booking?.date ?? '').replaceAll('-', '');
  const timePart = String(booking?.time ?? '').replace(':', '');
  return `LL-${datePart}-${timePart}`;
}

const OCCASION_LABELS = {
  birthday: 'Birthday',
  anniversary: 'Anniversary',
  engagement: 'Engagement',
  'date-night': 'Date night',
  business: 'Business meal',
};

/**
 * Success screen shown after `submitAPI` accepts the reservation.
 *
 * The heading receives focus on mount so keyboard and screen-reader users land
 * on the confirmation instead of staying at the (now unmounted) submit button.
 *
 * @param {{ booking: object, onBookAnother: () => void, onCancelled?: () => void }} props
 * `onCancelled` runs after the API confirms the cancellation, so the page can
 * forget the stored record.
 */
export default function ConfirmedBooking({ booking, onBookAnother, onCancelled }) {
  const headingRef = useRef(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [cancelError, setCancelError] = useState(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const handleCancel = async () => {
    setIsCancelling(true);
    setCancelError(null);

    try {
      const done = await cancelAPI();
      if (done) {
        setCancelled(true);
        onCancelled?.();
      } else {
        setCancelError(`We could not cancel online. Please call us on ${PHONE_NUMBER}.`);
      }
    } catch {
      setCancelError(`We could not cancel online. Please call us on ${PHONE_NUMBER}.`);
    } finally {
      setIsCancelling(false);
    }
  };

  const guestName = [booking?.firstName, booking?.lastName].filter(Boolean).join(' ');

  return (
    <div className={`container ${styles.wrapper}`}>
      <section className={styles.card} aria-labelledby="confirmation-heading">
        <p className={styles.badge} aria-hidden="true">
          &#10003;
        </p>
        <h1
          id="confirmation-heading"
          className={styles.heading}
          tabIndex={-1}
          data-autofocus
          ref={headingRef}
        >
          Your table is confirmed
        </h1>
        <p className={styles.lead}>
          Thank you{guestName ? `, ${guestName}` : ''}. We have sent the details to{' '}
          <strong>{booking?.email}</strong>.
        </p>

        <dl className={styles.details}>
          <div className={styles.detail}>
            <dt>Reference</dt>
            <dd>{bookingReference(booking)}</dd>
          </div>
          <div className={styles.detail}>
            <dt>Date</dt>
            <dd>{formatDateLabel(booking?.date)}</dd>
          </div>
          <div className={styles.detail}>
            <dt>Time</dt>
            <dd>{formatTimeLabel(booking?.time)}</dd>
          </div>
          <div className={styles.detail}>
            <dt>Guests</dt>
            <dd>{booking?.guests}</dd>
          </div>
          {booking?.occasion && OCCASION_LABELS[booking.occasion] ? (
            <div className={styles.detail}>
              <dt>Occasion</dt>
              <dd>{OCCASION_LABELS[booking.occasion]}</dd>
            </div>
          ) : null}
          {booking?.specialRequest ? (
            <div className={`${styles.detail} ${styles.detailWide}`}>
              <dt>Special requests</dt>
              <dd>{booking.specialRequest}</dd>
            </div>
          ) : null}
        </dl>

        <div className={styles.nextSteps}>
          <h2 className={styles.subheading}>What happens next</h2>
          <ul>
            <li>We hold your table for 15 minutes after the booking time.</li>
            <li>Need to change the number of guests? Call us on {PHONE_NUMBER}.</li>
            <li>Free cancellation up to 2 hours before your reservation.</li>
          </ul>
        </div>

        {cancelled ? (
          <p className={styles.cancelled} role="status">
            Your reservation has been cancelled. We hope to see you another time.
          </p>
        ) : null}

        {cancelError ? (
          <p className={styles.cancelError} role="alert">
            {cancelError}
          </p>
        ) : null}

        <div className={styles.actions}>
          <button type="button" className="btn btn--primary" onClick={onBookAnother}>
            Book another table
          </button>
          <Link className="btn btn--ghost" to="/">
            Back to home
          </Link>
          {!cancelled ? (
            <button
              type="button"
              className={`btn btn--ghost ${styles.cancel}`}
              onClick={handleCancel}
              disabled={isCancelling}
            >
              {isCancelling ? 'Cancelling…' : 'Cancel this reservation'}
            </button>
          ) : null}
        </div>
      </section>
    </div>
  );
}

ConfirmedBooking.propTypes = {
  booking: PropTypes.shape({
    firstName: PropTypes.string,
    lastName: PropTypes.string,
    email: PropTypes.string.isRequired,
    date: PropTypes.string.isRequired,
    time: PropTypes.string.isRequired,
    guests: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    occasion: PropTypes.string,
    specialRequest: PropTypes.string,
  }).isRequired,
  onBookAnother: PropTypes.func.isRequired,
  /** Called after a successful cancellation so the caller can clear its record. */
  onCancelled: PropTypes.func,
};
