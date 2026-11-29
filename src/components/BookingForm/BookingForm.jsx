import PropTypes from 'prop-types';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BOOKING_WINDOW_DAYS,
  GUESTS_MAX,
  GUESTS_MIN,
  OCCASIONS,
  SPECIAL_REQUEST_MAX_LENGTH,
  emptyBooking,
  formatDateLabel,
  formatTimeLabel,
  isFormValid,
  maxBookingDate,
  toBookingPayload,
  toISODate,
  validateBooking,
} from '../../utils/validation.js';
import ErrorSummary from '../ErrorSummary/ErrorSummary.jsx';
import { SelectField, TextAreaField, TextField } from '../FormField/FormField.jsx';
import styles from './BookingForm.module.css';

/** Stable ids: the error summary links back to the same ids. */
export const FIELD_IDS = {
  firstName: 'booking-first-name',
  lastName: 'booking-last-name',
  email: 'booking-email',
  date: 'booking-date',
  time: 'booking-time',
  guests: 'booking-guests',
  occasion: 'booking-occasion',
  specialRequest: 'booking-special-request',
};

const FIELD_LABELS = {
  firstName: 'First name',
  lastName: 'Last name',
  email: 'Email',
  date: 'Date',
  time: 'Time',
  guests: 'Number of guests',
  occasion: 'Occasion',
  specialRequest: 'Special requests',
};

const SUBMIT_ERROR =
  'We could not confirm your reservation just now. Please check your details and try again.';
const NETWORK_ERROR =
  'Something went wrong while sending your reservation. Check your connection and try again.';

/**
 * The reservation form.
 *
 * Validation strategy:
 * - the rules live in `utils/validation.js` and run on every render, so feedback
 *   is always in sync with the current values;
 * - a field only shows its message once it has been blurred (or after the first
 *   submit attempt) so the form does not shout at a half-filled form;
 * - on a failed submit the ErrorSummary is focused and announced through
 *   `role="alert"`, and every message links to the offending input;
 * - the submit button stays enabled. Disabling it would trap keyboard and
 *   screen-reader users with no explanation, and the guest could never trigger
 *   the messages that explain what is wrong.
 */
export default function BookingForm({
  availableTimes = [],
  availabilityFailed = false,
  initialDate = toISODate(),
  onDateChange,
  onSubmit,
  submitLabel = 'Make your reservation',
  headingId = 'booking-form-heading',
}) {
  const [values, setValues] = useState(() => ({
    ...emptyBooking,
    date: initialDate,
    guests: '2',
  }));
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const today = useMemo(() => new Date(), []);
  const minDate = toISODate(today);
  const maxDate = maxBookingDate(today);

  const errors = useMemo(
    () => validateBooking(values, { availableTimes, today }),
    [values, availableTimes, today],
  );

  /** Field errors that are allowed to be visible right now. */
  const visibleErrors = useMemo(
    () => Object.entries(errors).filter(([field]) => submitAttempted || Boolean(touched[field])),
    [errors, submitAttempted, touched],
  );

  const summaryItems = useMemo(
    () =>
      visibleErrors.map(([field, message]) => ({
        id: FIELD_IDS[field],
        label: FIELD_LABELS[field],
        message,
      })),
    [visibleErrors],
  );

  const errorFor = (field) =>
    visibleErrors.some(([name]) => name === field) ? errors[field] : undefined;

  const summaryRef = useRef(null);
  const focusSummaryPending = useRef(false);

  // The summary only exists after the failed submit has rendered.
  useEffect(() => {
    if (focusSummaryPending.current && summaryRef.current) {
      focusSummaryPending.current = false;
      summaryRef.current.focus();
    }
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setSubmitError(null);
    setValues((previous) => ({
      ...previous,
      [name]: value,
      // Slots depend on the day, so a new date invalidates the picked time.
      ...(name === 'date' ? { time: '' } : null),
    }));

    if (name === 'date') {
      onDateChange?.(value);
    }
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    setTouched((previous) => ({ ...previous, [name]: true }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitAttempted(true);
    setSubmitError(null);

    if (!isFormValid(errors)) {
      focusSummaryPending.current = true;
      // Reveal every message, not only the fields the guest happened to visit.
      setTouched(Object.fromEntries(Object.keys(FIELD_IDS).map((field) => [field, true])));
      return;
    }

    setIsSubmitting(true);
    try {
      const accepted = await onSubmit?.(toBookingPayload(values));
      if (!accepted) {
        setSubmitError(SUBMIT_ERROR);
      }
    } catch {
      setSubmitError(NETWORK_ERROR);
    } finally {
      setIsSubmitting(false);
    }
  };

  const noSlots = availableTimes.length === 0;
  const selectedDateLabel = formatDateLabel(values.date);

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby={headingId}
      data-testid="booking-form"
    >
      <p className={styles.note}>All fields are required unless marked optional.</p>

      {/* Only a failed submit gets the summary; blur-only messages sit next to their field. */}
      {submitAttempted && summaryItems.length > 0 ? (
        <ErrorSummary
          ref={summaryRef}
          errors={summaryItems}
          title="There is a problem with your reservation"
        />
      ) : null}

      {submitError ? (
        <p className={styles.submitError} role="alert">
          {submitError}
        </p>
      ) : null}

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Booking details</legend>

        <div className={styles.grid}>
          <TextField
            id={FIELD_IDS.date}
            name="date"
            type="date"
            label="Choose date"
            value={values.date}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errorFor('date')}
            hint={`We accept reservations up to ${BOOKING_WINDOW_DAYS} days ahead.`}
            min={minDate}
            max={maxDate}
            required
          />

          <SelectField
            id={FIELD_IDS.time}
            name="time"
            label="Choose time"
            value={values.time}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errorFor('time')}
            hint={noSlots ? undefined : 'Availability updates whenever you change the date.'}
            required
          >
            <option value="">
              {noSlots
                ? availabilityFailed
                  ? 'Times unavailable'
                  : 'No tables available'
                : 'Select a time'}
            </option>
            {availableTimes.map((time) => (
              <option key={time} value={time}>
                {formatTimeLabel(time)}
              </option>
            ))}
          </SelectField>

          <TextField
            id={FIELD_IDS.guests}
            name="guests"
            type="number"
            label="Number of guests"
            value={values.guests}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errorFor('guests')}
            hint={`Parties of ${GUESTS_MIN} to ${GUESTS_MAX}. For larger groups, please call us.`}
            min={GUESTS_MIN}
            max={GUESTS_MAX}
            step="1"
            inputMode="numeric"
            required
          />

          <SelectField
            id={FIELD_IDS.occasion}
            name="occasion"
            label="Occasion"
            value={values.occasion}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errorFor('occasion')}
          >
            {OCCASIONS.map((occasion) => (
              <option key={occasion.value || 'none'} value={occasion.value}>
                {occasion.label}
              </option>
            ))}
          </SelectField>
        </div>

        {/* Live region: announces the refreshed availability after a date change. */}
        {!noSlots && selectedDateLabel ? (
          <p className={styles.slotCount} role="status">
            {availableTimes.length} {availableTimes.length === 1 ? 'time' : 'times'} available on{' '}
            {selectedDateLabel}.
          </p>
        ) : null}

        {noSlots && selectedDateLabel && !availabilityFailed ? (
          <p className={styles.notice} role="status">
            Sorry &mdash; we have no tables left on {selectedDateLabel}. Please choose another day.
          </p>
        ) : null}
      </fieldset>

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Your details</legend>

        <div className={styles.grid}>
          <TextField
            id={FIELD_IDS.firstName}
            name="firstName"
            label="First name"
            value={values.firstName}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errorFor('firstName')}
            autoComplete="given-name"
            required
          />

          <TextField
            id={FIELD_IDS.lastName}
            name="lastName"
            label="Last name"
            value={values.lastName}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errorFor('lastName')}
            autoComplete="family-name"
            required
          />

          <TextField
            id={FIELD_IDS.email}
            name="email"
            type="email"
            label="Email"
            value={values.email}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errorFor('email')}
            hint="We send the confirmation and any updates to this address."
            autoComplete="email"
            inputMode="email"
            required
          />
        </div>

        <TextAreaField
          id={FIELD_IDS.specialRequest}
          name="specialRequest"
          label="Special requests"
          value={values.specialRequest}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errorFor('specialRequest')}
          hint={`${values.specialRequest.length}/${SPECIAL_REQUEST_MAX_LENGTH} characters. Allergies, high chairs, step-free access…`}
          maxLength={SPECIAL_REQUEST_MAX_LENGTH}
          rows={3}
        />
      </fieldset>

      <div className={styles.actions}>
        <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
          {isSubmitting ? 'Checking availability…' : submitLabel}
        </button>
        <p className={styles.status} role="status">
          {isSubmitting ? 'Sending your reservation, please wait.' : ''}
        </p>
      </div>
    </form>
  );
}

BookingForm.propTypes = {
  availableTimes: PropTypes.arrayOf(PropTypes.string),
  /** `true` when the availability request failed, so "no tables left" is not claimed. */
  availabilityFailed: PropTypes.bool,
  initialDate: PropTypes.string,
  onDateChange: PropTypes.func,
  onSubmit: PropTypes.func,
  submitLabel: PropTypes.string,
  headingId: PropTypes.string,
};
