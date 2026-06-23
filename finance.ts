import type { Balances, BudgetState, CategoryId, Movement } from './types';
import { CATEGORIES, splitIncome } from './money';

export const SCHEMA_VERSION = 1;

export function createInitialState(): BudgetState {
  return {
    version: SCHEMA_VERSION,
    balances: {
      spend: 18000,
      vacation: 0,
      invest: 0,
      savings: 0,
    },
    movements: [],
  };
}

export function totalCents(balances: Balances): number {
  return CATEGORIES.reduce((sum, c) => sum + balances[c.id], 0);
}

function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

export function applyIncome(
  state: BudgetState,
  amountCents: number,
  description: string,
  now: Date = new Date()
): Result<BudgetState> {
  if (!Number.isInteger(amountCents) || amountCents <= 0) {
    return { ok: false, error: 'Importo non valido.' };
  }

  const split = splitIncome(amountCents);
  const balances: Balances = { ...state.balances };
  for (const c of CATEGORIES) balances[c.id] += split[c.id];

  const movement: Movement = {
    id: newId(),
    date: now.toISOString(),
    type: 'income',
    amountCents,
    category: null,
    description: description.trim().slice(0, 200),
    totalAfterCents: totalCents(balances),
  };

  return {
    ok: true,
    value: { ...state, balances, movements: [movement, ...state.movements] },
  };
}

export function applyExpense(
  state: BudgetState,
  category: CategoryId,
  amountCents: number,
  description: string,
  now: Date = new Date()
): Result<BudgetState> {
  if (!Number.isInteger(amountCents) || amountCents <= 0) {
    return { ok: false, error: 'Importo non valido.' };
  }
  if (!(category in state.balances)) {
    return { ok: false, error: 'Sezione non valida.' };
  }
  if (amountCents > state.balances[category]) {
    return { ok: false, error: 'Saldo insufficiente in questa sezione.' };
  }

  const balances: Balances = { ...state.balances };
  balances[category] -= amountCents;

  const movement: Movement = {
    id: newId(),
    date: now.toISOString(),
    type: 'expense',
    amountCents,
    category,
    description: description.trim().slice(0, 200),
    totalAfterCents: totalCents(balances),
  };

  return {
    ok: true,
    value: { ...state, balances, movements: [movement, ...state.movements] },
  };
}
