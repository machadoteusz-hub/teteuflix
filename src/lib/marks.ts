import type { Mark, Marks } from '../types';

const STORAGE_KEY = 'teteuflix:marks:v1';

export function loadMarks(): Marks {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Marks;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveMarks(marks: Marks): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(marks));
  } catch {
    // Armazenamento indisponível (modo privado, cota cheia): a marca vale
    // só para esta sessão, sem quebrar a interface.
  }
}

export function setMark(marks: Marks, slug: string, mark: Mark | null): Marks {
  const next = { ...marks };
  if (mark) {
    next[slug] = { ...mark, updatedAt: new Date().toISOString() };
  } else {
    delete next[slug];
  }
  saveMarks(next);
  return next;
}
