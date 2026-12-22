import { useEffect, useState } from 'react';
import type { ChosenSession, Movie, Session } from '../types';

interface Props {
  movie: Movie;
  onClose: () => void;
  onChooseSession?: (chosen: ChosenSession) => void;
}

function groupSessions(sessions: Session[]) {
  const byCinema = new Map<string, Map<string, Session[]>>();
  for (const session of sessions) {
    if (!byCinema.has(session.cinema)) byCinema.set(session.cinema, new Map());
    const days = byCinema.get(session.cinema)!;
    const dayKey = `${session.weekday} ${session.dateLabel}`;
    if (!days.has(dayKey)) days.set(dayKey, []);
    days.get(dayKey)!.push(session);
  }
  return byCinema;
}

export default function MovieDetail({ movie, onClose, onChooseSession }: Props) {
  const [showTrailer, setShowTrailer] = useState(false);
  const grouped = groupSessions(movie.sessions);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <article
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={movie.title}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal__hero">
          <button
            type="button"
            className="modal__close"
            onClick={onClose}
            aria-label="Fechar"
          >
            ✕
          </button>
          {showTrailer && movie.trailerId ? (
            <iframe
              src={`https://www.youtube.com/embed/${movie.trailerId}?autoplay=1`}
              title={`Trailer de ${movie.title}`}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          ) : movie.posterUrl ? (
            <img src={movie.posterUrl} alt={`Pôster de ${movie.title}`} />
          ) : (
            <div className="card__poster--fallback" style={{ height: '100%' }}>
              {movie.title}
            </div>
          )}
        </div>

        <div className="modal__body">
          <h2>{movie.title}</h2>
          <p className="modal__meta">
            <span className="rating-chip">{movie.rating}</span>
            {movie.duration} · {movie.genres}
            {movie.estreiaDate
              ? ` · Estreia em ${new Date(
                  `${movie.estreiaDate}T12:00:00`,
                ).toLocaleDateString('pt-BR')}`
              : ''}
          </p>
          <p className="modal__synopsis">{movie.synopsis}</p>
          <p className="modal__credits">
            {movie.director ? (
              <>
                <strong>Direção:</strong> {movie.director}
                <br />
              </>
            ) : null}
            {movie.castMembers ? (
              <>
                <strong>Elenco:</strong> {movie.castMembers}
              </>
            ) : null}
          </p>

          <div className="modal__actions">
            <a
              className="btn btn--primary"
              href={movie.ticketUrl}
              target="_blank"
              rel="noreferrer"
            >
              🎟️ Comprar ingresso
            </a>
            {movie.trailerId && !showTrailer ? (
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setShowTrailer(true)}
              >
                ▶ Assistir ao trailer
              </button>
            ) : null}
          </div>

          <section className="sessions">
            <h3>Sessões</h3>
            <p className="sessions__hint">
              {onChooseSession
                ? 'Clique num horário para abrir o mapa da sala e ver a poltrona em 3D.'
                : 'Horários da programação pública dos dois cinemas.'}
            </p>
            {[...grouped.entries()].map(([cinema, days]) => (
              <div className="cinema-block" key={cinema}>
                <h4>{cinema}</h4>
                {[...days.entries()].map(([day, sessions]) => (
                  <div className="session-day" key={day}>
                    <p className="session-day__label">{day}</p>
                    <div className="session-chips">
                      {sessions.flatMap((session) =>
                        session.times.split(',').map((rawTime) => {
                          const time = rawTime.trim();
                          const key = `${session.sala}-${session.tags}-${time}`;
                          const content = (
                            <>
                              <strong>{time}</strong>
                              <small>
                                {session.sala} · {session.tags}
                              </small>
                            </>
                          );
                          return onChooseSession ? (
                            <button
                              type="button"
                              className="chip"
                              key={key}
                              onClick={() =>
                                onChooseSession({ movie, session, time })
                              }
                            >
                              {content}
                            </button>
                          ) : (
                            <span className="chip" key={key}>
                              {content}
                            </span>
                          );
                        }),
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </section>
        </div>
      </article>
    </div>
  );
}
