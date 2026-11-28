import aboutChefs from '../../assets/about-chefs.svg';
import styles from './About.module.css';

/** Story section: who we are and where to find us. */
export default function About() {
  return (
    <section id="about" className={`section ${styles.about}`} aria-labelledby="about-heading">
      <div className={`container ${styles.inner}`}>
        <div className={styles.copy}>
          <h2 id="about-heading" className={styles.title}>
            Little Lemon
          </h2>
          <p className={styles.city}>Chicago</p>
          <p>
            Little Lemon opened in 2003 with a simple idea: cook the food we grew up with, using
            ingredients from farms within a day&rsquo;s drive of the city.
          </p>
          <p>
            Brothers Adrian and Mario run the kitchen and the floor. Every dish is prepared to
            order, and every table gets a warm welcome &mdash; whether it is a birthday for twelve
            or a quiet dinner for two.
          </p>
          <p className={styles.hours}>
            <strong>Lunch:</strong> Tuesday &ndash; Sunday, 12:00 PM &ndash; 3:00 PM
            <br />
            <strong>Dinner:</strong> Daily, 5:00 PM &ndash; 10:00 PM
          </p>
        </div>

        <img
          className={styles.image}
          src={aboutChefs}
          alt="The two Little Lemon chefs plating a dish together in the kitchen"
          width="480"
          height="400"
          loading="lazy"
        />
      </div>
    </section>
  );
}
