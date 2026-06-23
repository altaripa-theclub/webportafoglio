import type { BudgetState } from './types';
import { totalCents } from './finance';
import { validateState } from './storage';

interface ExportEnvelope {
  app: string;
  version: number;
  exportedAt: string;
  totalCents: number;
  state: BudgetState;
}

export function buildExport(state: BudgetState): string {
  const envelope: ExportEnvelope = {
    app: 'budget-app',
    version: state.version,
    exportedAt: new Date().toISOString(),
    totalCents: totalCents(state.balances),
    state,
  };
  return JSON.stringify(envelope, null, 2);
}

export function downloadExport(state: BudgetState): void {
  const data = buildExport(state);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `budget-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseImport(
  text: string
): { ok: true; state: BudgetState } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: 'Il file non è un JSON valido.' };
  }

  const candidate =
    typeof parsed === 'object' && parsed !== null && 'state' in parsed
      ? (parsed as { state: unknown }).state
      : parsed;

  const valid = validateState(candidate);
  if (!valid) {
    return { ok: false, error: 'Il file non contiene dati di budget validi.' };
  }
  return { ok: true, state: valid };
}
