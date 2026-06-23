import type { CategoryId, CategoryMeta } from './types';

export const MAX_AMOUNT_CENTS = 1_000_000_000_00;

export const CATEGORIES: CategoryMeta[] = [
  { id: 'spend', label: 'Da spendere', percent: 20, icon: '💳' },
  { id: 'vacation', label: 'Fondo vacanze', percent: 10, icon: '✈️' },
  { id: 'invest', label: 'Investi', percent: 40, icon: '📈' },
  { id: 'savings', label: 'Risparmio', percent: 30, icon: '🏦' },
];

const PERCENT_SUM = CATEGORIES.reduce((s, c) => s + c.percent, 0);
if (PERCENT_SUM !== 100) {
  throw new Error(`Category percentages must sum to 100, got ${PERCENT_SUM}`);
}

const eurFormatter = new Intl.NumberFormat('it-IT', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatEuro(cents: number): string {
  return eurFormatter.format(cents / 100);
}

/**
 * Parse a user-typed amount string into integer cents.
 * Accepts Italian "1.234,56" and English "1234.56" notations.
 */
export function parseAmountToCents(
  raw: string
): { ok: true; cents: number } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (trimmed === '') return { ok: false, error: 'Inserisci un importo.' };

  let s = trimmed.replace(/\s/g, '').replace(/€/g, '');

  const hasComma = s.includes(',');
  const hasDot = s.includes('.');
  if (hasComma && hasDot) {
    const lastComma = s.lastIndexOf(',');
    const lastDot = s.lastIndexOf('.');
    if (lastComma > lastDot) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else {
      s = s.replace(/,/g, '');
    }
  } else if (hasComma) {
    s = s.replace(',', '.');
  }

  if (!/^\d+(\.\d+)?$/.test(s)) {
    return { ok: false, error: 'Importo non valido. Usa solo numeri (es. 100,50).' };
  }

  const value = Number(s);
  if (!Number.isFinite(value)) return { ok: false, error: 'Importo non valido.' };
  if (value <= 0) return { ok: false, error: 'L\u2019importo deve essere maggiore di zero.' };

  const cents = Math.round(value * 100);
  if (cents <= 0) return { ok: false, error: 'L\u2019importo è troppo piccolo.' };
  if (cents > MAX_AMOUNT_CENTS) return { ok: false, error: 'Importo troppo elevato.' };

  return { ok: true, cents };
}

/**
 * Split income exactly using the largest-remainder method.
 * Guarantees sum(shares) === amountCents, always.
 */
export function splitIncome(amountCents: number): Record<CategoryId, number> {
  const shares = CATEGORIES.map((c) => {
    const exact = (amountCents * c.percent) / 100;
    const floor = Math.floor(exact);
    return { id: c.id, floor, remainder: exact - floor };
  });

  const allocated = shares.reduce((s, x) => s + x.floor, 0);
  let leftover = amountCents - allocated;

  const order = [...shares].sort(
    (a, b) => b.remainder - a.remainder || CATEGORIES.findIndex((c) => c.id === a.id)
  );

  const result = {} as Record<CategoryId, number>;
  for (const s of shares) result[s.id] = s.floor;
  for (let i = 0; i < order.length && leftover > 0; i++) {
    result[order[i].id] += 1;
    leftover -= 1;
  }
  return result;
}
