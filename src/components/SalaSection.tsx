import { useEffect, useMemo, useState } from 'react';
import { buildAuditorium, defaultSeat, type Seat } from '../lib/seats';
import type { ChosenSession } from '../types';
import SeatMap from './SeatMap';
import SeatViewer3D from './SeatViewer3D';

interface Props {
  chosen: ChosenSession;
  onClose: () => void;
}

export default function SalaSection({ chosen, onClose }: Props) {
  const auditorium = useMemo(() => buildAuditorium(chosen), [chosen]);
  const [seat, setSeat] = useState<Seat>(() => defaultSeat(auditorium));

  // Trocar de sessão volta para uma poltrona central livre da nova sala.
  useEffect(() => {
    setSeat(defaultSeat(auditorium));
  }, [auditorium]);

  const { movie, session, time } = chosen;

  return (
    <section className="sala" id="sala">
      <div className="sala__head">
        <h2>Mapa da sala</h2>
        <button type="button" className="btn btn--ghost btn--small" onClick={onClose}>
          ✕ Fechar mapa
        </button>
      </div>
      <p className="sala__sub">
        <strong>{movie.title}</strong> · {session.cinema} · {session.sala} ·{' '}
        {session.weekday} {session.dateLabel} às {time} · {session.tags}
      </p>

      <p className="simulation-note">
        ⚠️ <strong>Simulação visual:</strong> as poltronas em vermelho são uma
        simulação para você explorar a sala — o Cinemark não publica a
        ocupação real fora da compra, então isso <strong>não</strong> é a
        disponibilidade de venda. Confira e compre na{' '}
        <a href={movie.ticketUrl} target="_blank" rel="noreferrer">
          página oficial do ingresso
        </a>
        .
      </p>

      <div className="sala__grid">
        <SeatMap auditorium={auditorium} selected={seat} onSelect={setSeat} />
        <SeatViewer3D seat={seat} auditorium={auditorium} movieTitle={movie.title} />
      </div>
    </section>
  );
}
