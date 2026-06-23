import { describe, it, expect } from 'vitest';
import { weeklyPatrimony } from './series';
import type { Movement } from './types';

function mv(partial: Partial<Movement> & { date: string; totalAfterCents: number }): Movement {
  return {
    id: Math.random().toString(36).slice(2),
    type: 'income',
    amountCents: 0,
    category: null,
    description: '',
    ...partial,
  };
}

describe('weeklyPatrimony', () => {
  it('returns empty for no movements', () => {
    expect(weeklyPatrimony([])).toEqual([]);
  });

  it('reconstructs baseline before first movement', () => {
    const m = mv({ date: '2026-05-04T10:00:00Z', type: 'income', amountCents: 10000, totalAfterCents: 28000 });
    const pts = weeklyPatrimony([m]);
    expect(pts).toHaveLength(2);
    expect(pts[0].totalCents).toBe(18000);
    expect(pts[1].totalCents).toBe(28000);
  });

  it('carries value forward across empty weeks', () => {
    const a = mv({ date: '2026-05-04T09:00:00Z', type: 'income', amountCents: 10000, totalAfterCents: 28000 });
    const b = mv({ date: '2026-05-18T09:00:00Z', type: 'income', amountCents: 2000, totalAfterCents: 30000 });
    const pts = weeklyPatrimony([b, a]);
    const totals = pts.map((p) => p.totalCents);
    expect(totals).toEqual([18000, 28000, 28000, 30000]);
  });

  it('uses last movement of a week as end value', () => {
    const a = mv({ date: '2026-05-04T09:00:00Z', type: 'income', amountCents: 10000, totalAfterCents: 28000 });
    const b = mv({ date: '2026-05-06T09:00:00Z', type: 'expense', amountCents: 3000, totalAfterCents: 25000 });
    const pts = weeklyPatrimony([a, b]);
    expect(pts[pts.length - 1].totalCents).toBe(25000);
  });
});
