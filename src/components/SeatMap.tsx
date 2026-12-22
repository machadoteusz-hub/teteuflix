import { Fragment } from 'react';
import { isAccessible, isReserved, type Auditorium, type Seat } from '../lib/seats';

interface Props {
  auditorium: Auditorium;
  selected: Seat;
  onSelect: (seat: Seat) => void;
}

function seatClass(seat: Seat, selected: Seat): string {
  const classes = ['seat'];
  if (isAccessible(seat)) classes.push('seat--accessible');
  if (isReserved(seat)) classes.push('seat--reserved');
  if (seat.code === selected.code) classes.push('seat--selected');
  return classes.join(' ');
}

export default function SeatMap({ auditorium, selected, onSelect }: Props) {
  return (
    <div className="seatmap" aria-label="Mapa de poltronas da sala">
      <div className="door-row">
        <span className="door door--emergency">⬅ Saída de emergência</span>
        <span className="door door--emergency">Saída de emergência ➡</span>
      </div>

      <div className="screen">TELA</div>
      <p className="screen-label">Frente da sala</p>

      <div className="seat-rows">
        {auditorium.rows.map((row) => (
          <div className="seat-row" key={row.letter}>
            <span className="seat-row__letter">{row.letter}</span>
            {row.blocks.map((block, blockIndex) => (
              <Fragment key={`${row.letter}-bloco-${blockIndex}`}>
                {blockIndex > 0 ? (
                  <span
                    className="aisle"
                    key={`corredor-${row.letter}-${blockIndex}`}
                    title="Corredor"
                  />
                ) : null}
                {block.map((seat) => (
                  <button
                    type="button"
                    key={seat.code}
                    className={seatClass(seat, selected)}
                    onClick={() => onSelect(seat)}
                    aria-label={`Poltrona ${seat.code}${
                      isAccessible(seat) ? ', acessibilidade' : ''
                    }${isReserved(seat) ? ', reservada (simulação)' : ', livre (simulação)'}`}
                    aria-pressed={seat.code === selected.code}
                    title={`${seat.code}${isAccessible(seat) ? ' · acessibilidade' : ''}${
                      isReserved(seat) ? ' · reservada (simulação)' : ' · livre (simulação)'
                    }`}
                  >
                    {isAccessible(seat) ? '♿' : seat.number}
                  </button>
                ))}
              </Fragment>
            ))}
            <span className="seat-row__letter">{row.letter}</span>
          </div>
        ))}
      </div>

      <div className="door-row">
        <span className="door">⬅ Entrada / saída</span>
        <span className="door">Entrada / saída ➡</span>
      </div>

      <div className="legend">
        <span className="legend__item">
          <span className="legend__swatch legend__swatch--free" /> Livre
        </span>
        <span className="legend__item">
          <span className="legend__swatch legend__swatch--reserved" /> Reservada
        </span>
        <span className="legend__item">
          <span className="legend__swatch legend__swatch--selected" /> Selecionada
        </span>
        <span className="legend__item">
          <span className="legend__swatch legend__swatch--accessible" /> Acessibilidade
        </span>
        <span className="legend__item">┆ Corredor</span>
      </div>
    </div>
  );
}
