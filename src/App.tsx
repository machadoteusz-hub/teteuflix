import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import MovieDetail from './components/MovieDetail';
import MovieRow from './components/MovieRow';
import {
  CINEMAS,
  allGenres,
  catalog,
  filterMovies,
  formatUpdatedAt,
  isEstreia,
} from './lib/catalog';
import { loadMarks, setMark } from './lib/marks';
import type { ChosenSession, Mark, Marks, Movie } from './types';

// O mapa da sala + Three.js só carregam quando uma sessão é escolhida.
const SalaSection = lazy(() => import('./components/SalaSection'));

export default function App() {
  const [query, setQuery] = useState('');
  const [cinema, setCinema] = useState('');
  const [genre, setGenre] = useState('');
  const [selected, setSelected] = useState<Movie | null>(null);
  const [chosen, setChosen] = useState<ChosenSession | null>(null);
  const [marks, setMarks] = useState<Marks>(() => loadMarks());
  const [view, setView] = useState<'inicio' | 'lista' | 'assisti'>('inicio');

  const genres = useMemo(() => allGenres(catalog.movies), []);
  const visible = useMemo(
    () => filterMovies(catalog.movies, { query, cinema, genre }),
    [query, cinema, genre],
  );

  const handleMark = (slug: string, mark: Mark | null) => {
    setMarks((current) => setMark(current, slug, mark));
  };

  const minhaLista = visible.filter((movie) => marks[movie.slug]?.kind === 'quero');
  const jaAssisti = visible.filter((movie) => marks[movie.slug]?.kind === 'assisti');
  const estreias = visible.filter(isEstreia);
  const emCartaz = visible.filter(
    (movie) => movie.status === 'cartaz' && !isEstreia(movie),
  );
  const emBreve = visible.filter((movie) => movie.status === 'breve');
  useEffect(() => {
    if (chosen) {
      document.getElementById('sala')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chosen]);

  const featured =
    catalog.movies.find((movie) => movie.slug === 'vingadores-doutor-destino') ??
    catalog.movies[0];

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          TETEU<span>FLIX</span>
        </div>
        <p className="topbar__tag">Cinemark Aracaju · Shopping Jardins + RioMar</p>
        <nav className="topbar__nav">
          <button
            type="button"
            className={`nav-btn ${view === 'inicio' ? 'nav-btn--active' : ''}`}
            onClick={() => setView('inicio')}
          >
            Início
          </button>
          <button
            type="button"
            className={`nav-btn ${view === 'lista' ? 'nav-btn--active' : ''}`}
            onClick={() => setView('lista')}
          >
            ♥ Minha lista
          </button>
          <button
            type="button"
            className={`nav-btn ${view === 'assisti' ? 'nav-btn--active' : ''}`}
            onClick={() => setView('assisti')}
          >
            ✓ Já assisti
          </button>
        </nav>
      </header>

      <main>
        <section className="hero">
          {featured.posterUrl ? (
            <img className="hero__img" src={featured.posterUrl} alt="" />
          ) : null}
          <p className="hero__kicker">Estreia da semana</p>
          <h1>{featured.title}</h1>
          <p className="hero__meta">
            {featured.genres} · {featured.duration} · Classificação{' '}
            {featured.rating}
          </p>
          <p className="hero__synopsis">{featured.synopsis}</p>
          <div className="hero__actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => setSelected(featured)}
            >
              ▶ Ver sessões
            </button>
            <a
              className="btn btn--ghost"
              href={featured.ticketUrl}
              target="_blank"
              rel="noreferrer"
            >
              🎟️ Comprar ingresso
            </a>
          </div>
        </section>

        <div className="toolbar">
          <label className="search">
            <span aria-hidden="true">🔎</span>
            <input
              type="search"
              placeholder="Buscar filme…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <select
            className="select"
            value={cinema}
            onChange={(event) => setCinema(event.target.value)}
            aria-label="Filtrar por cinema"
          >
            <option value="">Todos os cinemas</option>
            {CINEMAS.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <select
            className="select"
            value={genre}
            onChange={(event) => setGenre(event.target.value)}
            aria-label="Filtrar por gênero"
          >
            <option value="">Todos os gêneros</option>
            {genres.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <p className="updated-at">
          Catálogo atualizado em {formatUpdatedAt(catalog.updatedAt)} ·{' '}
          {catalog.movies.length} filmes ·{' '}
          {catalog.movies.reduce((sum, movie) => sum + movie.sessions.length, 0)}{' '}
          sessões
        </p>

        {view === 'lista' ? (
          minhaLista.length > 0 ? (
            <MovieRow title="♥ Minha lista" movies={minhaLista} marks={marks} onOpen={setSelected} />
          ) : (
            <p className="empty">
              Sua lista está vazia. Abra um filme e toque em “Quero assistir”.
            </p>
          )
        ) : view === 'assisti' ? (
          jaAssisti.length > 0 ? (
            <MovieRow title="✓ Já assisti" movies={jaAssisti} marks={marks} onOpen={setSelected} />
          ) : (
            <p className="empty">
              Nenhum filme marcado ainda. Abra um filme, toque em “Já assisti”
              e deixe sua nota.
            </p>
          )
        ) : visible.length === 0 ? (
          <p className="empty">
            Nenhum filme encontrado com esses filtros. Tente outra busca.
          </p>
        ) : (
          <>
            <MovieRow title="Estreias da semana" movies={estreias} marks={marks} onOpen={setSelected} />
            <MovieRow title="Em cartaz" movies={emCartaz} marks={marks} onOpen={setSelected} />
            <MovieRow title="Em breve" movies={emBreve} marks={marks} onOpen={setSelected} />
          </>
        )}

        {chosen ? (
          <Suspense fallback={<p className="empty">Carregando a sala em 3D…</p>}>
            <SalaSection chosen={chosen} onClose={() => setChosen(null)} />
          </Suspense>
        ) : null}
      </main>

      <footer className="footer">
        <p>
          TeteuFlix é um projeto pessoal, sem vínculo com a Cinemark. A
          ocupação das poltronas exibida no mapa da sala é uma{' '}
          <strong>simulação visual</strong> — confira a disponibilidade real na
          página oficial de compra do ingresso.
        </p>
      </footer>

      {selected ? (
        <MovieDetail
          movie={selected}
          onClose={() => setSelected(null)}
          mark={marks[selected.slug]}
          onMark={handleMark}
          onChooseSession={(session) => {
            setChosen(session);
            setSelected(null);
          }}
        />
      ) : null}
    </div>
  );
}
