import { useMemo, useState } from 'react';
import type { Movement } from '../lib/types';
import { CATEGORIES, formatEuro } from '../lib/money';

interface Props {
  movements: Movement[];
}

const PAGE_SIZE = 25;

const dateFormatter = new Intl.DateTimeFormat('it-IT', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

function categoryLabel(id: string | null): string {
  if (id === null) return 'Tutte (suddivisione)';
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

export function History({ movements }: Props) {
  const [visible, setVisible] = useState(PAGE_SIZE);
  const shown = useMemo(() => movements.slice(0, visible), [movements, visible]);

  if (movements.length === 0) {
    return (
      <section className="panel" aria-labelledby="history-heading">
        <h2 id="history-heading" className="panel__title">Storico movimenti</h2>
        <p className="empty">Nessun movimento registrato.</p>
      </section>
    );
  }

  return (
    <section className="panel" aria-labelledby="history-heading">
      <h2 id="history-heading" className="panel__title">
        Storico movimenti <span className="panel__count">({movements.length})</span>
      </h2>

      <div className="table-wrap" role="region" aria-label="Tabella movimenti" tabIndex={0}>
        <table className="history">
          <thead>
            <tr>
              <th scope="col">Data</th>
              <th scope="col">Tipo</th>
              <th scope="col">Sezione</th>
              <th scope="col">Descrizione</th>
              <th scope="col" className="num">Importo</th>
              <th scope="col" className="num">Saldo dopo</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((m) => (
              <tr key={m.id}>
                <td>{dateFormatter.format(new Date(m.date))}</td>
                <td>
                  <span className={`tag tag--${m.type}`}>
                    {m.type === 'income' ? 'Entrata' : 'Uscita'}
                  </span>
                </td>
                <td>{categoryLabel(m.category)}</td>
                <td className="desc">{m.description || '—'}</td>
                <td className={`num amount amount--${m.type}`}>
                  {m.type === 'income' ? '+' : '−'}{formatEuro(m.amountCents)}
                </td>
                <td className="num">{formatEuro(m.totalAfterCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {visible < movements.length && (
        <button
          type="button"
          className="btn btn--ghost load-more"
          onClick={() => setVisible((v) => v + PAGE_SIZE)}
        >
          Mostra altri ({movements.length - visible} rimanenti)
        </button>
      )}
    </section>
  );
}
