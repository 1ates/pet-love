import { Link } from 'react-router-dom';

export function Home() {
  return (
    <div className="page">
      <section className="hero">
        <div>
          <h1 className="hero__title">
            Take good care of your small pets
          </h1>
          <p className="hero__text">
            Choosing a pet for your home is a choice that is meant to enrich your life with
            immeasurable joy and tenderness.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link className="btn btn--solid" to="/notices">Find pet</Link>
            <Link className="btn btn--ghost" to="/friends">Our friends</Link>
          </div>
        </div>

        <div className="hero__visual" role="img" aria-label="Illustration of a pet looking for a home">
          <div
            style={{
              height: '100%', borderRadius: 30, background: 'rgba(255,255,255,.35)',
              display: 'grid', placeItems: 'center', fontSize: 96, lineHeight: 1,
            }}
            aria-hidden="true"
          >
            🐾
          </div>
          <span className="hero__badge">Love is four-legged</span>
        </div>
      </section>

      <section className="page" style={{ paddingBottom: 0 }}>
        <div className="grid-cards">
          {[
            { to: '/news', title: 'News', text: 'Stories and advice about pets, curated from trusted sources.' },
            { to: '/notices', title: 'Find pet', text: 'Search notices by category, gender, species and city.' },
            { to: '/friends', title: 'Our friends', text: 'Shelters and partners that help animals find a home.' },
          ].map((item) => (
            <article className="card" key={item.to}>
              <div className="card__body">
                <h2 className="card__title">{item.title}</h2>
                <p className="card__text">{item.text}</p>
                <Link className="learn-more" to={item.to}>Open section</Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
