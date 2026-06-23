import { useCallback, useEffect, useRef, useState } from 'react';
import type { BudgetState, CategoryId } from '../lib/types';
import { applyExpense, applyIncome, createInitialState } from '../lib/finance';
import { loadState, saveState, clearState } from '../lib/storage';

export function useBudget() {
  const [state, setState] = useState<BudgetState>(() => loadState());
  const [persistenceOk, setPersistenceOk] = useState(true);
  const firstRun = useRef(true);

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
    }
    const ok = saveState(state);
    setPersistenceOk(ok);
  }, [state]);

  const addIncome = useCallback(
    (amountCents: number, description: string) => {
      const res = applyIncome(state, amountCents, description);
      if (res.ok) setState(res.value);
      return res;
    },
    [state]
  );

  const addExpense = useCallback(
    (category: CategoryId, amountCents: number, description: string) => {
      const res = applyExpense(state, category, amountCents, description);
      if (res.ok) setState(res.value);
      return res;
    },
    [state]
  );

  const reset = useCallback(() => {
    clearState();
    setState(createInitialState());
  }, []);

  const replaceState = useCallback((next: BudgetState) => {
    setState(next);
  }, []);

  return { state, persistenceOk, addIncome, addExpense, reset, replaceState };
}
