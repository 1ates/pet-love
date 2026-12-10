import { Header } from "../../components/Header/Header";
import styles from './Home.module.css';

/**
 * Figma: a yellow rounded card holds the header, the headline and the paragraph;
 * a photo card sits directly beneath it. Desktop cards are 1216x384 at a 32px
 * side margin with a 60px radius; mobile cards are 335 wide with a 30px radius.
 */
export function Home() {
  return (
    <div className='home'>
      <section className='home__hero'>
        <Header hero />

        <div className='home__body'>
          <h1 className='home__title'>
            Take good <span>care</span> of your small pets
          </h1>
          <p className='home__text'>
            Choosing a pet for your home is a choice that is meant to enrich your life with immeasurable joy and
            tenderness.
          </p>
        </div>
      </section>

      <div className='home__image' aria-hidden='true'>
        <span>🐾</span>
      </div>
    </div>
  );
}
