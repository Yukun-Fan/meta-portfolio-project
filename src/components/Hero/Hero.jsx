import { Link } from 'react-router-dom';
import heroDish from '../../assets/hero-dish.svg';
import styles from './Hero.module.css';

/** Above-the-fold hero: brand statement plus the main call to action. */
export default function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-heading">
      <div className={`container ${styles.inner}`}>
        <div className={styles.copy}>
          <h1 id="hero-heading" className={styles.title}>
            Little Lemon
          </h1>
          <p className={styles.city}>Chicago</p>
          <p className={styles.lead}>
            We are a family owned Mediterranean restaurant, focused on traditional recipes served
            with a modern twist. Join us for lunch or dinner, seven days a week.
          </p>
          <Link className={`btn btn--primary ${styles.cta}`} to="/reservations">
            Reserve a table
          </Link>
          <p className={styles.hours}>Open daily &middot; 5:00 PM &ndash; 10:00 PM</p>
        </div>
        <img
          className={styles.image}
          src={heroDish}
          alt="A plated Mediterranean salmon dish garnished with lemon slices and greens"
          width="560"
          height="560"
        />
      </div>
    </section>
  );
}
