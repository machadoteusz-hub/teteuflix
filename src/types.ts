export type MovieStatus = 'cartaz' | 'breve';

export interface Session {
  cinema: string;
  dateLabel: string;
  weekday: string;
  sala: string;
  tags: string;
  times: string;
}

export interface Movie {
  slug: string;
  title: string;
  status: MovieStatus;
  synopsis: string;
  duration: string;
  rating: string;
  genres: string;
  director: string;
  castMembers: string;
  estreiaDate: string | null;
  trailerId: string | null;
  posterUrl: string | null;
  ticketUrl: string;
  sourceUrl: string;
  sessions: Session[];
}

export interface Catalog {
  updatedAt: string;
  source: string;
  movies: Movie[];
}

/** Marca pessoal do usuário: quero assistir ou já assisti (com nota). */
export interface Mark {
  kind: 'quero' | 'assisti';
  rating?: number;
  comment?: string;
  updatedAt: string;
}

export type Marks = Record<string, Mark>;

/** Sessão escolhida para abrir o mapa da sala. */
export interface ChosenSession {
  movie: Movie;
  session: Session;
  time: string;
}
