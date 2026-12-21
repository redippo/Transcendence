function Icon({ name }: { name: string }) {
  return <img className="icon" alt="" src={`/assets/${name}.svg`} />;
}

export default function App() {
  return (
    <>
      <header>
        <a className="brand" href="/" aria-label="LEEFTS home">
          <img src="/assets/Group.svg" alt="" />
          <img src="/assets/Group1.svg" alt="" />
        </a>
        <a href="#stock">Explore listings ↗</a>
      </header>
      <main>
          <section className="hero">
            <div>
              <small>• The surplus stock marketplace</small>
              <h1>
                Good stock.
                <br />
                <em>Better together.</em>
              </h1>
              <p>
                Find surplus stock from local companies, or give your own
                inventory a second life. Connect directly and work out the
                details together.
              </p>
              <a className="cta" href="#stock">
                Explore listings <Icon name="Arrow" />
              </a>
            </div>
            <div className="scene"></div>
          </section>
        <section id="stock">
          <h2>The local marketplace</h2>
        </section>
      </main>
      <footer>LEEFTS · Giving surplus stock a second life.</footer>
    </>
  );
}
