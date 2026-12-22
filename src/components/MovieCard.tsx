import { cinemasOf, isEstreia } from '../lib/catalog';
import type { Mark, Movie } from '../types';

interface Props {
  movie: Movie;
  mark?: Mark;
  onOpen: (movie: Movie) => void;
}

export default function MovieCard({ movie, mark, onOpen }: Props) {
  const cinemas = cinemasOf(movie)
    .map((cinema) => cinema.replace('Cinemark ', ''))
    .join(' · ');

  return (
    <button type="button" className="card" onClick={() => onOpen(movie)}>
      {movie.posterUrl ? (
        <img
          className="card__poster"
          src={movie.posterUrl}
          alt={`Pôster de ${movie.title}`}
          loading="lazy"
        />
      ) : (
        <div className="card__poster card__poster--fallback">{movie.title}</div>
      )}
      <div className="card__body">
        {movie.status === 'breve' ? (
          <span className="badge badge--soon">Em breve</span>
        ) : isEstreia(movie) ? (
          <span className="badge">Estreia</span>
        ) : null}
        {mark ? (
          <span className="badge badge--mark">
            {mark.kind === 'quero'
              ? '♥ Na minha lista'
              : `✓ Já assisti${mark.rating ? ` · ${'★'.repeat(mark.rating)}` : ''}`}
          </span>
        ) : null}
        <p className="card__title">{movie.title}</p>
        <p className="card__meta">
          {movie.genres} · {movie.duration}
        </p>
        <p className="card__meta">{cinemas}</p>
      </div>
    </button>
  );
}
