import About from '../components/About/About.jsx';
import Hero from '../components/Hero/Hero.jsx';
import Specials from '../components/Specials/Specials.jsx';
import Testimonials from '../components/Testimonials/Testimonials.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';

/** Landing page: hero, weekly specials, guest reviews and the restaurant story. */
export default function Home() {
  useDocumentTitle('Home');

  return (
    <>
      <Hero />
      <Specials />
      <Testimonials />
      <About />
    </>
  );
}
