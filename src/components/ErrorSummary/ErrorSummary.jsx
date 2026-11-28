import PropTypes from 'prop-types';
import styles from './ErrorSummary.module.css';

/**
 * Accessible error summary.
 *
 * Mirrors the GOV.UK pattern: when submission fails the summary is rendered
 * inside a `role="alert"` region (so it is announced immediately) and every
 * message links to the offending field.
 *
 * @param {{ errors: Array<{ id: string, label: string, message: string }>, title: string, ref }} props
 */
export default function ErrorSummary({ errors = [], title = 'There is a problem', ref = null }) {
  if (errors.length === 0) {
    return null;
  }

  return (
    <div className={styles.summary} role="alert" tabIndex={-1} ref={ref}>
      <h2 className={styles.title}>{title}</h2>
      <ul className={styles.list}>
        {errors.map(({ id, label, message }) => (
          <li key={id}>
            <a href={`#${id}`}>
              {label}: {message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

ErrorSummary.propTypes = {
  errors: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      message: PropTypes.string.isRequired,
    }),
  ),
  title: PropTypes.string,
};
