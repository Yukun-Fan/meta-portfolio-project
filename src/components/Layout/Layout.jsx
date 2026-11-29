import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from '../Header/Header.jsx';
import Footer from '../Footer/Footer.jsx';
import styles from './Layout.module.css';

/**
 * Page shell shared by every route.
 *
 * Accessibility notes:
 * - a "Skip to main content" link is the first focusable element
 * - `<main id="main-content" tabIndex={-1}>` is the skip target and also
 *   receives focus after a route change, so screen reader users are not left
 *   at the bottom of the page after navigating
 * - a page can claim that focus with `[data-autofocus]` (the confirmation
 *   heading does) so the destination announces its own headline
 * - `#hash` links (Menu/About in the header) scroll to the matching section
 */
export default function Layout() {
  const { pathname, hash } = useLocation();
  const mainRef = useRef(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const autofocusTarget = mainRef.current?.querySelector('[data-autofocus]');
    (autofocusTarget ?? mainRef.current)?.focus();
  }, [pathname]);

  useEffect(() => {
    if (!hash) {
      return;
    }
    const target = document.getElementById(hash.slice(1));
    if (target && typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [hash, pathname]);

  return (
    <div className={styles.shell}>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <Header />
      <main id="main-content" ref={mainRef} tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
