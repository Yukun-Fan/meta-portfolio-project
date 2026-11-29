import { Link } from 'react-router-dom';
import logo from '../../assets/logo.svg';
import styles from './Footer.module.css';

const SOCIAL_LINKS = [
  { href: 'https://www.instagram.com/', label: 'Instagram' },
  { href: 'https://www.facebook.com/', label: 'Facebook' },
  { href: 'https://x.com/', label: 'X (Twitter)' },
];

/**
 * Site footer: brand blurb, doormat navigation, contact details and socials.
 * External links open in a new tab and announce that to assistive technology.
 */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.brandColumn}>
          <img src={logo} alt="Little Lemon" width="56" height="56" />
          <p className={styles.tagline}>
            Family owned Mediterranean restaurant serving fresh, seasonal food in the heart of
            Chicago.
          </p>
        </div>

        <nav aria-labelledby="footer-navigation-heading" className={styles.column}>
          <h2 id="footer-navigation-heading" className={styles.heading}>
            Doormat navigation
          </h2>
          <ul className={styles.list}>
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/#specials">Menu</Link>
            </li>
            <li>
              <Link to="/#about">About</Link>
            </li>
            <li>
              <Link to="/reservations">Reservations</Link>
            </li>
          </ul>
        </nav>

        <div className={styles.column}>
          <h2 id="footer-contact-heading" className={styles.heading}>
            Contact
          </h2>
          <address className={styles.address} aria-labelledby="footer-contact-heading">
            1234 W Randolph St
            <br />
            Chicago, IL 60607
            <br />
            <a href="tel:+13125550198">(312) 555-0198</a>
            <br />
            <a href="mailto:hello@littlelemon.example">hello@littlelemon.example</a>
          </address>
        </div>

        <div className={styles.column}>
          <h2 id="footer-social-heading" className={styles.heading}>
            Social media
          </h2>
          <ul className={styles.list} aria-labelledby="footer-social-heading">
            {SOCIAL_LINKS.map((link) => (
              <li key={link.label}>
                <a href={link.href} target="_blank" rel="noopener noreferrer">
                  {link.label}
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={styles.legal}>
        <p>
          &copy; {year} Little Lemon. Capstone project for the Meta Front-End Developer
          Professional Certificate.
        </p>
      </div>
    </footer>
  );
}
