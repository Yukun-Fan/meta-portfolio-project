import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Nav from '../Nav/Nav.jsx';
import logo from '../../assets/logo.svg';
import styles from './Header.module.css';

/**
 * Site header with the Little Lemon wordmark and the responsive main menu.
 *
 * The menu button follows the disclosure pattern:
 *   aria-expanded + aria-controls, closes on Escape, on outside navigation and
 *   whenever the route changes.
 */
export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const [activePath, setActivePath] = useState(pathname);

  // React's "derive state during render" pattern (instead of an effect): close
  // the mobile menu whenever the route changes, with no extra render pass.
  if (pathname !== activePath) {
    setActivePath(pathname);
    setIsMenuOpen(false);
  }

  useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen]);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.brand} aria-label="Little Lemon, go to home page">
          <img className={styles.logo} src={logo} alt="" width="52" height="52" />
          <span className={styles.brandText}>
            <span className={styles.brandName}>Little Lemon</span>
            <span className={styles.brandCity}>Chicago</span>
          </span>
        </Link>

        <button
          type="button"
          className={styles.menuButton}
          aria-expanded={isMenuOpen}
          aria-controls="primary-navigation"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <span className={styles.menuIcon} data-open={isMenuOpen} aria-hidden="true" />
          <span className="visually-hidden">{isMenuOpen ? 'Close menu' : 'Open menu'}</span>
        </button>

        <Nav id="primary-navigation" className={styles.nav} isOpen={isMenuOpen} onNavigate={closeMenu} />
      </div>
      <div className={styles.accentBar} aria-hidden="true" />
    </header>
  );
}
