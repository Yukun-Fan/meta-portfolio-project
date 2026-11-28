import { Link } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import styles from './NotFound.module.css';

/** Catch-all route. */
export default function NotFound() {
  useDocumentTitle('Page not found');

  return (
    <div className={`container ${styles.page}`}>
      <p className={styles.code} aria-hidden="true">
        404
      </p>
      <h1 className={styles.heading}>We could not find that page</h1>
      <p className={styles.lead}>
        The link may be broken, or the page may have moved. You can head back to the home page, or
        book a table and let us take care of dinner.
      </p>
      <div className={styles.actions}>
        <Link className="btn btn--primary" to="/">
          Back to home
        </Link>
        <Link className="btn btn--ghost" to="/reservations">
          Reserve a table
        </Link>
      </div>
    </div>
  );
}
