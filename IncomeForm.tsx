import { useId, useState } from 'react';
import { CATEGORIES, formatEuro, parseAmountToCents, splitIncome } from '../lib/money';
import type { Result } from '../lib/finance';
import type { BudgetState } from '../lib/types';

interface Props {
  onSubmit: (amountCents: number, description: string) => Result<BudgetState>;
}

export function IncomeForm({ onSubmit }: Props) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const amountId = useId();
  const descId = useId();
  const errId = useId();

  const preview = (() => {
    const parsed = parseAmountToCents(amount);
    return parsed.ok ? splitIncome(parsed.cents) : null;
  })();

  function handleSubmit() {
    setSuccess(null);
    const parsed = parseAmountToCents(amount);
    if (!parsed.ok) { setError(parsed.error); return; }
    const res = onSubmit(parsed.cents, description);
    if (!res.ok) { setError(res.error); return; }
    setError(null);
    setSuccess(`Entrata di ${formatEuro(parsed.cents)} registrata.`);
    setAmount('');
    setDescription('');
  }

  return (
    <section className="panel" aria-labelledby="income-heading">
      <h2 id="income-heading" className="panel__title">Registra un'entrata</h2>
      <p className="panel__hint">
        L'importo viene suddiviso: 20% Da spendere, 10% Fondo vacanze, 40% Investi, 30% Risparmio.
      </p>

      <div className="field">
        <label htmlFor={amountId}>Importo (€)</label>
        <input
          id={amountId}
          inputMode="decimal"
          autoComplete="off"
          placeholder="es. 1.000,00"
          value={amount}
          onChange={(e) => { setAmount(e.target.value); setError(null); }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errId : undefined}
        />
      </div>

      <div className="field">
        <label htmlFor={descId}>Descrizione (facoltativa)</label>
        <input
          id={descId}
          type="text"
          autoComplete="off"
          placeholder="es. Stipendio giugno"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      {preview && (
        <ul className="split-preview" aria-label="Anteprima suddivisione">
          {CATEGORIES.map((c) => (
            <li key={c.id}>
              <span>{c.icon} {c.label}</span>
              <strong>+{formatEuro(preview[c.id])}</strong>
            </li>
          ))}
        </ul>
      )}

      {error && <p id={errId} className="msg msg--error" role="alert">{error}</p>}
      {success && <p className="msg msg--ok" role="status">{success}</p>}

      <button type="button" className="btn btn--primary" onClick={handleSubmit}>
        Aggiungi entrata
      </button>
    </section>
  );
}
