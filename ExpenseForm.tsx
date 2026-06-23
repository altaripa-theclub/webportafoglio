import { useId, useState } from 'react';
import { CATEGORIES, formatEuro, parseAmountToCents } from '../lib/money';
import type { Result } from '../lib/finance';
import type { Balances, BudgetState, CategoryId } from '../lib/types';

interface Props {
  balances: Balances;
  onSubmit: (category: CategoryId, amountCents: number, description: string) => Result<BudgetState>;
}

export function ExpenseForm({ balances, onSubmit }: Props) {
  const [category, setCategory] = useState<CategoryId>('spend');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const catId = useId();
  const amountId = useId();
  const descId = useId();
  const errId = useId();

  const available = balances[category];

  function handleSubmit() {
    setSuccess(null);
    const parsed = parseAmountToCents(amount);
    if (!parsed.ok) { setError(parsed.error); return; }
    const res = onSubmit(category, parsed.cents, description);
    if (!res.ok) { setError(res.error); return; }
    const label = CATEGORIES.find((c) => c.id === category)?.label ?? '';
    setError(null);
    setSuccess(`Spesa di ${formatEuro(parsed.cents)} da "${label}".`);
    setAmount('');
    setDescription('');
  }

  return (
    <section className="panel" aria-labelledby="expense-heading">
      <h2 id="expense-heading" className="panel__title">Registra una spesa</h2>
      <p className="panel__hint">
        Scegli la sezione da cui sottrarre. Non puoi spendere più del saldo disponibile.
      </p>

      <div className="field">
        <label htmlFor={catId}>Sezione</label>
        <select
          id={catId}
          value={category}
          onChange={(e) => { setCategory(e.target.value as CategoryId); setError(null); }}
        >
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.icon} {c.label} ({formatEuro(balances[c.id])})
            </option>
          ))}
        </select>
        <span className="field__help">Disponibile: {formatEuro(available)}</span>
      </div>

      <div className="field">
        <label htmlFor={amountId}>Importo (€)</label>
        <input
          id={amountId}
          inputMode="decimal"
          autoComplete="off"
          placeholder="es. 50,00"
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
          placeholder="es. Cena, benzina, ..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      {error && <p id={errId} className="msg msg--error" role="alert">{error}</p>}
      {success && <p className="msg msg--ok" role="status">{success}</p>}

      <button type="button" className="btn btn--secondary" onClick={handleSubmit}>
        Sottrai spesa
      </button>
    </section>
  );
}
