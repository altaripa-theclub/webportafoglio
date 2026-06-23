import type { Balances } from '../lib/types';
import { CATEGORIES, formatEuro } from '../lib/money';
import { totalCents } from '../lib/finance';

interface Props {
  balances: Balances;
}

export function Dashboard({ balances }: Props) {
  const total = totalCents(balances);

  return (
    <section className="dashboard" aria-labelledby="total-heading">
      <header className="total">
        <h2 id="total-heading" className="total__label">Patrimonio totale</h2>
        <p className="total__value" aria-live="polite">{formatEuro(total)}</p>
      </header>

      <ul className="cards" role="list">
        {CATEGORIES.map((c) => {
          const value = balances[c.id];
          const share = total > 0 ? Math.round((value / total) * 100) : 0;
          return (
            <li key={c.id} className={`card card--${c.id}`}>
              <span className="card__icon" aria-hidden="true">{c.icon}</span>
              <span className="card__label">{c.label}</span>
              <span className="card__value" aria-live="polite">{formatEuro(value)}</span>
              <span className="card__meta">
                {c.percent}% delle entrate · {share}% del totale
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
