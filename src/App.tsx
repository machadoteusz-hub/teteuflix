export default function App() {
  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          TETEU<span>FLIX</span>
        </div>
        <p className="topbar__tag">Cinemark Aracaju · Shopping Jardins + RioMar</p>
      </header>

      <main>
        <section className="hero hero--empty">
          <p className="hero__kicker">Sua Netflix pessoal do cinema</p>
          <h1>Os filmes em cartaz, do seu jeito.</h1>
          <p className="hero__synopsis">
            Catálogo dos Cinemark de Aracaju com sessões, mapa da sala e a
            poltrona em 3D 360° antes de você sair de casa.
          </p>
        </section>
      </main>

      <footer className="footer">
        <p>
          TeteuFlix é um projeto pessoal, sem vínculo com a Cinemark. A
          ocupação das poltronas exibida no mapa da sala é uma{' '}
          <strong>simulação visual</strong> — confira a disponibilidade real na
          página oficial de compra do ingresso.
        </p>
      </footer>
    </div>
  );
}
