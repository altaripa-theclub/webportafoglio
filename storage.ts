import type { BudgetState, Balances, CategoryId, Movement } from './types';
import { CATEGORIES } from './money';
import { createInitialState, SCHEMA_VERSION } from './finance';

const STORAGE_KEY = 'budget-app:v1';

function isFiniteNonNegativeInt(v: unknown): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0 && Number.isFinite(v);
}

function validateBalances(input: unknown): Balances | null {
  if (typeof input !== 'object' || input === null) return null;
  const obj = input as Record<string, unknown>;
  const out = {} as Balances;
  for (const c of CATEGORIES) {
    const v = obj[c.id];
    if (!isFiniteNonNegativeInt(v)) return null;
    out[c.id] = v as number;
  }
  return out;
}

function validateMovement(input: unknown): Movement | null {
  if (typeof input !== 'object' || input === null) return null;
  const m = input as Record<string, unknown>;
  if (typeof m.id !== 'string') return null;
  if (typeof m.date !== 'string' || Number.isNaN(Date.parse(m.date))) return null;
  if (m.type !== 'income' && m.type !== 'expense') return null;
  if (!isFiniteNonNegativeInt(m.amountCents)) return null;
  const validCat = m.category === null || CATEGORIES.some((c) => c.id === m.category);
  if (!validCat) return null;
  if (typeof m.description !== 'string') return null;
  if (!isFiniteNonNegativeInt(m.totalAfterCents)) return null;
  return {
    id: m.id,
    date: m.date,
    type: m.type,
    amountCents: m.amountCents as number,
    category: m.category as CategoryId | null,
    description: m.description,
    totalAfterCents: m.totalAfterCents as number,
  };
}

export function validateState(input: unknown): BudgetState | null {
  if (typeof input !== 'object' || input === null) return null;
  const obj = input as Record<string, unknown>;

  const balances = validateBalances(obj.balances);
  if (!balances) return null;

  if (!Array.isArray(obj.movements)) return null;
  const movements: Movement[] = [];
  for (const raw of obj.movements) {
    const mv = validateMovement(raw);
    if (!mv) return null;
    movements.push(mv);
  }

  return { version: SCHEMA_VERSION, balances, movements };
}

export function loadState(): BudgetState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    const valid = validateState(parsed);
    return valid ?? createInitialState();
  } catch {
    return createInitialState();
  }
}

export function saveState(state: BudgetState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
