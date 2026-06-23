/**
 * Domain types for the budget app.
 *
 * All monetary amounts are stored as INTEGER CENTS (number), never as
 * decimal euros. 100,00 € is stored as 10000. This eliminates
 * floating-point rounding errors (0.1 + 0.2 !== 0.3 in JS). Conversion
 * to/from euros happens only at the UI boundary (see money.ts).
 */

export type CategoryId = 'spend' | 'vacation' | 'invest' | 'savings';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  percent: number;
  icon: string;
}

export type MovementType = 'income' | 'expense';

export interface Movement {
  id: string;
  date: string;
  type: MovementType;
  amountCents: number;
  category: CategoryId | null;
  description: string;
  totalAfterCents: number;
}

export type Balances = Record<CategoryId, number>;

export interface BudgetState {
  version: number;
  balances: Balances;
  movements: Movement[];
}
