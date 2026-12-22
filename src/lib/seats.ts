import type { ChosenSession } from '../types';

export type SeatStatus = 'livre' | 'reservada' | 'acessibilidade' | 'acessibilidade-reservada';

export interface Seat {
  code: string;
  row: string;
  rowIndex: number;
  number: number;
  status: SeatStatus;
}

export interface SeatRow {
  letter: string;
  index: number;
  /** Blocos de poltronas separados por corredores. */
  blocks: Seat[][];
}

export interface Auditorium {
  vip: boolean;
  rows: SeatRow[];
  totalSeats: number;
}

/**
 * Layout representativo da sala. Salas comuns: fileiras A–K, 16 poltronas
 * por fileira com corredores após as poltronas 4 e 12. Salas VIP:
 * fileiras A–F, 10 poltronas com corredor central.
 */
function layoutFor(vip: boolean) {
  return vip
    ? { rowCount: 6, blocks: [5, 5] }
    : { rowCount: 11, blocks: [4, 8, 4] };
}

/** Hash determinístico simples (FNV-1a) para a simulação ser estável. */
function hash(text: string): number {
  let value = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    value ^= text.charCodeAt(i);
    value = Math.imul(value, 0x01000193);
  }
  return (value >>> 0) / 0xffffffff;
}

/**
 * Monta o mapa da sala para a sessão escolhida.
 *
 * IMPORTANTE: a ocupação é uma SIMULAÇÃO visual determinística. O Cinemark
 * Brasil não publica a ocupação real fora do fluxo de compra, então nenhum
 * estado aqui representa disponibilidade de venda.
 */
export function buildAuditorium(chosen: ChosenSession): Auditorium {
  const vip = chosen.session.tags.toUpperCase().includes('VIP');
  const { rowCount, blocks } = layoutFor(vip);
  const seatsPerRow = blocks.reduce((sum, size) => sum + size, 0);
  const seed = [
    chosen.movie.slug,
    chosen.session.cinema,
    chosen.session.sala,
    chosen.session.dateLabel,
    chosen.time,
  ].join('|');

  const rows: SeatRow[] = [];
  for (let rowIndex = 0; rowIndex < rowCount; rowIndex += 1) {
    const letter = String.fromCharCode('A'.charCodeAt(0) + rowIndex);
    const rowBlocks: Seat[][] = [];
    let number = 0;
    for (const blockSize of blocks) {
      const block: Seat[] = [];
      for (let i = 0; i < blockSize; i += 1) {
        number += 1;
        const code = `${letter}${number}`;
        // Lugares de acessibilidade nas extremidades da última fileira.
        const accessible =
          rowIndex === rowCount - 1 && (number === 1 || number === seatsPerRow);
        const reserved = hash(`${seed}|${code}`) < 0.3;
        block.push({
          code,
          row: letter,
          rowIndex,
          number,
          status: accessible
            ? reserved
              ? 'acessibilidade-reservada'
              : 'acessibilidade'
            : reserved
              ? 'reservada'
              : 'livre',
        });
      }
      rowBlocks.push(block);
    }
    rows.push({ letter, index: rowIndex, blocks: rowBlocks });
  }

  return { vip, rows, totalSeats: rowCount * seatsPerRow };
}

export function isReserved(seat: Seat): boolean {
  return seat.status === 'reservada' || seat.status === 'acessibilidade-reservada';
}

export function isAccessible(seat: Seat): boolean {
  return seat.status.startsWith('acessibilidade');
}

/** Poltrona inicial: livre, perto do centro da sala. */
export function defaultSeat(auditorium: Auditorium): Seat {
  const all = auditorium.rows.flatMap((row) => row.blocks.flat());
  const centerRow = Math.floor(auditorium.rows.length / 2);
  const centerNumber =
    Math.max(...all.map((seat) => seat.number)) / 2;
  const free = all.filter((seat) => !isReserved(seat));
  const pool = free.length > 0 ? free : all;
  return pool.reduce((best, seat) => {
    const score =
      Math.abs(seat.rowIndex - centerRow) * 10 +
      Math.abs(seat.number - centerNumber);
    const bestScore =
      Math.abs(best.rowIndex - centerRow) * 10 +
      Math.abs(best.number - centerNumber);
    return score < bestScore ? seat : best;
  });
}

export function seatPositionLabel(seat: Seat, auditorium: Auditorium): string {
  const totalRows = auditorium.rows.length;
  const depth =
    seat.rowIndex < totalRows / 3
      ? 'perto da tela'
      : seat.rowIndex < (totalRows * 2) / 3
        ? 'no meio da sala'
        : 'no fundo da sala';
  return `Fileira ${seat.row}, poltrona ${seat.number} — ${depth}`;
}
