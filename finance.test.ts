import { describe, it, expect } from 'vitest';
import { parseAmountToCents, splitIncome, formatEuro } from './money';
import { applyExpense, applyIncome, createInitialState, totalCents } from './finance';

describe('parseAmountToCents', () => {
  it('parses plain decimals', () => {
    expect(parseAmountToCents('100')).toEqual({ ok: true, cents: 10000 });
    expect(parseAmountToCents('100.50')).toEqual({ ok: true, cents: 10050 });
  });
  it('parses Italian comma decimals', () => {
    expect(parseAmountToCents('100,50')).toEqual({ ok: true, cents: 10050 });
    expect(parseAmountToCents('1.234,56')).toEqual({ ok: true, cents: 123456 });
  });
  it('parses English thousands', () => {
    expect(parseAmountToCents('1,234.56')).toEqual({ ok: true, cents: 123456 });
  });
  it('rejects invalid input', () => {
    expect(parseAmountToCents('').ok).toBe(false);
    expect(parseAmountToCents('abc').ok).toBe(false);
    expect(parseAmountToCents('-10').ok).toBe(false);
    expect(parseAmountToCents('0').ok).toBe(false);
    expect(parseAmountToCents('1e5').ok).toBe(false);
  });
});

describe('splitIncome', () => {
  it('splits a round amount exactly', () => {
    const s = splitIncome(10000);
    expect(s).toEqual({ spend: 2000, vacation: 1000, invest: 4000, savings: 3000 });
  });
  it('always sums back to the original (no lost cents)', () => {
    for (const amount of [1, 3, 7, 99, 3333, 100001, 123457]) {
      const s = splitIncome(amount);
      expect(s.spend + s.vacation + s.invest + s.savings).toBe(amount);
    }
  });
  it('handles 1 cent', () => {
    const s = splitIncome(1);
    expect(s.spend + s.vacation + s.invest + s.savings).toBe(1);
  });
});

describe('applyIncome', () => {
  it('updates balances and total correctly', () => {
    const res = applyIncome(createInitialState(), 10000, 'Stipendio');
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value.balances).toEqual({
      spend: 18000 + 2000,
      vacation: 1000,
      invest: 4000,
      savings: 3000,
    });
    expect(totalCents(res.value.balances)).toBe(18000 + 10000);
    expect(res.value.movements).toHaveLength(1);
    expect(res.value.movements[0].type).toBe('income');
  });
});

describe('applyExpense', () => {
  it('subtracts from one category only', () => {
    const res = applyExpense(createInitialState(), 'spend', 5000, 'Cena');
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value.balances.spend).toBe(13000);
    expect(totalCents(res.value.balances)).toBe(13000);
  });
  it('rejects overdraft', () => {
    const res = applyExpense(createInitialState(), 'vacation', 100, 'x');
    expect(res.ok).toBe(false);
  });
  it('allows spending exactly the available balance', () => {
    const res = applyExpense(createInitialState(), 'spend', 18000, 'all');
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.value.balances.spend).toBe(0);
  });
});

describe('formatEuro', () => {
  it('formats cents as Italian euro', () => {
    expect(formatEuro(18000)).toMatch(/180,00/);
    expect(formatEuro(0)).toMatch(/0,00/);
  });
});
