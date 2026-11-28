import PropTypes from 'prop-types';
import { Link, NavLink } from 'react-router-dom';
import styles from './Nav.module.css';

/** In-page anchors on the home page. */
const SECTION_LINKS = [
  { to: '/#specials', label: 'Menu' },
  { to: '/#about', label: 'About' },
];

const navLinkClass = ({ isActive }) =>
  isActive ? `${styles.link} ${styles.active}` : styles.link;

/**
 * Primary navigation.
 *
 * `NavLink` sets `aria-current="page"` automatically for the active route, so
 * screen reader users know where they are without relying on colour alone.
 */
export default function Nav({ id, className = '', isOpen = false, onNavigate }) {
  return (
    <nav
      id={id}
      aria-label="Main"
      data-open={isOpen}
      className={[styles.nav, className].filter(Boolean).join(' ')}
    >
      <ul className={styles.list} onClick={onNavigate}>
        <li>
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
        </li>
        {SECTION_LINKS.map((link) => (
          <li key={link.to}>
            <Link to={link.to} className={styles.link}>
              {link.label}
            </Link>
          </li>
        ))}
        <li>
          <NavLink to="/reservations" className={navLinkClass}>
            Reservations
          </NavLink>
        </li>
      </ul>
    </nav>
  );
}

Nav.propTypes = {
  /** id referenced by the menu button's `aria-controls`. */
  id: PropTypes.string.isRequired,
  className: PropTypes.string,
  /** Mobile menu state. Ignored from the 48rem breakpoint upwards. */
  isOpen: PropTypes.bool,
  /** Called when any link inside the list is activated (closes the mobile menu). */
  onNavigate: PropTypes.func,
};
