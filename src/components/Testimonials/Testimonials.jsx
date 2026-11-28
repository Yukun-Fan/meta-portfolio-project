import PropTypes from 'prop-types';
import styles from './Testimonials.module.css';

const REVIEWS = [
  {
    id: 'taylor',
    name: 'Taylor R.',
    rating: 5,
    quote: 'Best Mediterranean food in Chicago. The lemon dessert alone is worth the trip.',
  },
  {
    id: 'amara',
    name: 'Amara K.',
    rating: 5,
    quote:
      'I booked a table for six in under a minute and the team remembered my mum\u2019s birthday.',
  },
  {
    id: 'diego',
    name: 'Diego M.',
    rating: 4,
    quote: 'Fresh ingredients, warm service and a lovely terrace. We will definitely be back.',
  },
  {
    id: 'priya',
    name: 'Priya S.',
    rating: 5,
    quote: 'The Greek salad and the grilled fish are worth crossing the city for.',
  },
];

/** Star rating: the stars are decorative, the rating is announced as text. */
function Rating({ rating }) {
  return (
    <p className={styles.rating}>
      <span aria-hidden="true" className={styles.stars}>
        {'\u2605'.repeat(rating)}
        {'\u2606'.repeat(5 - rating)}
      </span>
      <span className="visually-hidden">Rated {rating} out of 5 stars</span>
    </p>
  );
}

Rating.propTypes = {
  rating: PropTypes.number.isRequired,
};

/** Guest reviews, marked up as figures with block quotes. */
export default function Testimonials() {
  return (
    <section className={`section ${styles.testimonials}`} aria-labelledby="testimonials-heading">
      <div className="container">
        <h2 id="testimonials-heading" className={styles.heading}>
          What our guests say
        </h2>
        <p className={`section-subtitle ${styles.subtitle}`}>
          Over 2,400 reviews from diners across Chicago.
        </p>

        <ul className={styles.grid}>
          {REVIEWS.map((review) => (
            <li key={review.id}>
              <figure className={styles.card}>
                <Rating rating={review.rating} />
                <blockquote className={styles.quote}>
                  <p>&ldquo;{review.quote}&rdquo;</p>
                </blockquote>
                <figcaption className={styles.author}>
                  <span className={styles.avatar} aria-hidden="true">
                    {review.name.charAt(0)}
                  </span>
                  {review.name}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
