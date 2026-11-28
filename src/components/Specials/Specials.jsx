import { Link } from 'react-router-dom';
import greekSalad from '../../assets/dish-greek-salad.svg';
import bruschetta from '../../assets/dish-bruschetta.svg';
import lemonDessert from '../../assets/dish-lemon-dessert.svg';
import { PHONE_NUMBER } from '../../utils/validation.js';
import styles from './Specials.module.css';

const SPECIALS = [
  {
    id: 'greek-salad',
    name: 'Greek salad',
    price: '$12.99',
    image: greekSalad,
    alt: 'Greek salad with feta cubes, olives and herbs in a shallow bowl',
    description:
      'The famous Greek salad of crispy lettuce, peppers, olives and our Chicago style feta cheese, garnished with crunchy garlic and rosemary croutons.',
  },
  {
    id: 'bruschetta',
    name: 'Bruschetta',
    price: '$5.99',
    image: bruschetta,
    alt: 'Grilled bread topped with diced tomato and basil',
    description:
      'Our bruschetta is made from grilled bread that has been smeared with garlic and seasoned with salt and olive oil.',
  },
  {
    id: 'lemon-dessert',
    name: 'Lemon dessert',
    price: '$5.00',
    image: lemonDessert,
    alt: 'Slice of lemon cake with citrus cream on a small plate',
    description:
      'This comes straight from grandma’s recipe book; every last ingredient has been sourced and is as authentic as can be imagined.',
  },
];

/** "This week's specials" cards. */
export default function Specials() {
  return (
    <section id="specials" className={`section ${styles.specials}`} aria-labelledby="specials-heading">
      <div className="container">
        <div className={styles.headingRow}>
          <h2 id="specials-heading" className={styles.heading}>
            This week&rsquo;s specials!
          </h2>
          <Link className="btn btn--ghost" to="/#specials">
            Online menu
          </Link>
        </div>

        <ul className={styles.grid}>
          {SPECIALS.map((dish) => (
            <li key={dish.id}>
              <article className={styles.card} aria-labelledby={`dish-${dish.id}`}>
                <img
                  className={styles.image}
                  src={dish.image}
                  alt={dish.alt}
                  width="320"
                  height="240"
                  loading="lazy"
                />
                <div className={styles.body}>
                  <header className={styles.cardHeader}>
                    <h3 id={`dish-${dish.id}`} className={styles.name}>
                      {dish.name}
                    </h3>
                    <p className={styles.price}>{dish.price}</p>
                  </header>
                  <p className={styles.description}>{dish.description}</p>
                  <a className={styles.order} href="tel:+13125550198">
                    Order a delivery
                    <span className="visually-hidden"> for {dish.name} &mdash; call {PHONE_NUMBER}</span>
                  </a>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
