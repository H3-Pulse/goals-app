import { Weekday } from '@/types';

export function todayISO(): string {
  return toISO(new Date());
}

export function toISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function fromISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// Konverton JS getDay() (0=Diel) në indeksin tonë lokal (0=Hën ... 6=Dje)
export function toLocalWeekday(date: Date): Weekday {
  const jsDay = date.getDay(); // 0=Diel..6=Shtu
  return ((jsDay + 6) % 7) as Weekday;
}

export function isSameDay(a: string, b: string): boolean {
  return a === b;
}

export function addDays(iso: string, days: number): string {
  const d = fromISO(iso);
  d.setDate(d.getDate() + days);
  return toISO(d);
}

export function startOfMonth(year: number, month: number): Date {
  return new Date(year, month, 1);
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function formatTime(time?: string): string {
  return time ?? '';
}

export function compareTimes(a?: string, b?: string): number {
  if (!a && !b) return 0;
  if (!a) return 1; // pa orë shkon në fund
  if (!b) return -1;
  return a.localeCompare(b);
}
