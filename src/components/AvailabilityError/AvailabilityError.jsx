import PropTypes from 'prop-types';
import styles from './AvailabilityError.module.css';

/**
 * Banner shown when the availability request fails.
 *
 * `role="alert"` announces the problem as soon as it appears, and the retry
 * button gives the guest a way forward without reloading the whole page (and
 * losing everything they have typed into the form).
 */
export default function AvailabilityError({ message, onRetry }) {
  return (
    <div className={styles.banner} role="alert">
      <p className={styles.message}>{message}</p>
      {onRetry ? (
        <button type="button" className={`btn btn--ghost ${styles.action}`} onClick={onRetry}>
          Try loading the times again
        </button>
      ) : null}
    </div>
  );
}

AvailabilityError.propTypes = {
  message: PropTypes.string.isRequired,
  /** Retries the failed request. The button is hidden when omitted. */
  onRetry: PropTypes.func,
};
