import type { Movement } from './types';

export interface WeekPoint {
  weekStartMs: number;
  label: string;
  totalCents: number;
}

const MAX_WEEKS = 600;

const labelFmt = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short' });

function startOfWeek(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  const dow = (x.getDay() + 6) % 7;
  x.setDate(x.getDate() - dow);
  return x;
}

function signedDelta(m: Movement): number {
  return m.type === 'income' ? m.amountCents : -m.amountCents;
}

export function weeklyPatrimony(movements: Movement[]): WeekPoint[] {
  if (movements.length === 0) return [];

  const asc = [...movements].sort((a, b) => Date.parse(a.date) - Date.parse(b.date));

  const baseline = asc[0].totalAfterCents - signedDelta(asc[0]);

  const endByWeek = new Map<number, number>();
  for (const m of asc) {
    endByWeek.set(startOfWeek(new Date(m.date)).getTime(), m.totalAfterCents);
  }

  const firstWk = startOfWeek(new Date(asc[0].date));
  const lastWkMs = startOfWeek(new Date(asc[asc.length - 1].date)).getTime();

  const points: WeekPoint[] = [];

  const baseWk = startOfWeek(new Date(firstWk.getTime() - 7 * 24 * 3600 * 1000));
  points.push({
    weekStartMs: baseWk.getTime(),
    label: labelFmt.format(baseWk),
    totalCents: baseline,
  });

  let last = baseline;
  let cursor = new Date(firstWk);
  let guard = 0;
  while (cursor.getTime() <= lastWkMs && guard < MAX_WEEKS) {
    const wk = cursor.getTime();
    if (endByWeek.has(wk)) last = endByWeek.get(wk)!;
    points.push({ weekStartMs: wk, label: labelFmt.format(cursor), totalCents: last });
    cursor.setDate(cursor.getDate() + 7);
    cursor = startOfWeek(cursor);
    guard++;
  }

  return points;
}
