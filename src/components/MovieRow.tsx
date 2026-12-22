import type { Marks, Movie } from '../types';
import MovieCard from './MovieCard';

interface Props {
  title: string;
  movies: Movie[];
  marks?: Marks;
  onOpen: (movie: Movie) => void;
}

export default function MovieRow({ title, movies, marks, onOpen }: Props) {
  if (movies.length === 0) return null;
  return (
    <section className="row">
      <h2>{title}</h2>
      <div className="row__scroller">
        {movies.map((movie) => (
          <MovieCard
            key={movie.slug}
            movie={movie}
            mark={marks?.[movie.slug]}
            onOpen={onOpen}
          />
        ))}
      </div>
    </section>
  );
}
