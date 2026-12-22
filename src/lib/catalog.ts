import rawCatalog from '../data/catalog.json';
import type { Catalog, Movie } from '../types';

export const catalog = rawCatalog as Catalog;

export const CINEMAS = [
  'Cinemark Shopping Jardins',
  'Cinemark RioMar Aracaju',
] as const;

export function allGenres(movies: Movie[]): string[] {
  const set = new Set<string>();
  for (const movie of movies) {
    for (const genre of movie.genres.split(',')) {
      const clean = genre.trim();
      if (clean) set.add(clean);
    }
  }
  return [...set].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

/**
 * Estreia da semana: entrou em cartaz nos 7 dias anteriores à atualização
 * do catálogo, ou é novidade em cartaz sem data de estreia registrada.
 */
export function isEstreia(movie: Movie): boolean {
  if (movie.status !== 'cartaz') return false;
  if (!movie.estreiaDate) return true;
  const updated = new Date(catalog.updatedAt).getTime();
  const estreia = new Date(`${movie.estreiaDate}T12:00:00`).getTime();
  const sevenDays = 7 * 24 * 60 * 60 * 1000;
  return updated - estreia <= sevenDays && estreia <= updated + sevenDays;
}

export interface CatalogFilter {
  query: string;
  cinema: string;
  genre: string;
}

export function filterMovies(movies: Movie[], filter: CatalogFilter): Movie[] {
  const query = filter.query.trim().toLowerCase();
  return movies.filter((movie) => {
    if (query && !movie.title.toLowerCase().includes(query)) return false;
    if (
      filter.genre &&
      !movie.genres.toLowerCase().includes(filter.genre.toLowerCase())
    ) {
      return false;
    }
    if (
      filter.cinema &&
      !movie.sessions.some((session) => session.cinema === filter.cinema)
    ) {
      return false;
    }
    return true;
  });
}

export function formatUpdatedAt(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function cinemasOf(movie: Movie): string[] {
  return [...new Set(movie.sessions.map((session) => session.cinema))];
}
