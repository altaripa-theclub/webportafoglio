import { useRef, useState } from 'react';
import type { BudgetState } from '../lib/types';
import { downloadExport, parseImport } from '../lib/export';

interface Props {
  state: BudgetState;
  onImport: (state: BudgetState) => void;
  onReset: () => void;
  persistenceOk: boolean;
}

export function DataControls({ state, onImport, onReset, persistenceOk }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  function handleImportFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const result = parseImport(String(reader.result ?? ''));
      if (!result.ok) { setMsg({ type: 'error', text: result.error }); return; }
      onImport(result.state);
      setMsg({ type: 'ok', text: 'Dati importati correttamente.' });
    };
    reader.onerror = () => setMsg({ type: 'error', text: 'Impossibile leggere il file.' });
    reader.readAsText(file);
  }

  return (
    <section className="panel" aria-labelledby="data-heading">
      <h2 id="data-heading" className="panel__title">Gestione dati</h2>

      {!persistenceOk && (
        <p className="msg msg--error" role="alert">
          Il salvataggio automatico non è disponibile (es. navigazione privata).
          Esporta i dati per non perderli.
        </p>
      )}

      <div className="controls">
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => { downloadExport(state); setMsg({ type: 'ok', text: 'Esportazione avviata.' }); }}
        >
          📥 Esporta (.json)
        </button>

        <button type="button" className="btn btn--ghost" onClick={() => fileRef.current?.click()}>
          📤 Importa file
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleImportFile(f);
            e.target.value = '';
          }}
        />

        {!confirmingReset ? (
          <button
            type="button"
            className="btn btn--danger"
            onClick={() => setConfirmingReset(true)}
          >
            Azzera tutto
          </button>
        ) : (
          <span className="confirm">
            <span className="confirm__text">Cancellare tutto?</span>
            <button
              type="button"
              className="btn btn--danger"
              onClick={() => { onReset(); setConfirmingReset(false); setMsg({ type: 'ok', text: 'Dati azzerati.' }); }}
            >
              Sì, azzera
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => setConfirmingReset(false)}
            >
              Annulla
            </button>
          </span>
        )}
      </div>

      {msg && (
        <p className={`msg msg--${msg.type === 'ok' ? 'ok' : 'error'}`} role="status">{msg.text}</p>
      )}
    </section>
  );
}
