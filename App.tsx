import { useBudget } from './hooks/useBudget';
import { Dashboard } from './components/Dashboard';
import { IncomeForm } from './components/IncomeForm';
import { ExpenseForm } from './components/ExpenseForm';
import { History } from './components/History';
import { PatrimonyChart } from './components/PatrimonyChart';
import { DataControls } from './components/DataControls';

export default function App() {
  const { state, persistenceOk, addIncome, addExpense, reset, replaceState } = useBudget();

  return (
    <div className="app">
      <header className="app__header">
        <p className="app__eyebrow">Gestione capitale personale</p>
        <h1 className="app__title">Il mio budget</h1>
      </header>

      <main className="app__main">
        <Dashboard balances={state.balances} />

        <div className="grid-two">
          <IncomeForm onSubmit={addIncome} />
          <ExpenseForm balances={state.balances} onSubmit={addExpense} />
        </div>

        <History movements={state.movements} />
        <PatrimonyChart movements={state.movements} />

        <DataControls
          state={state}
          onImport={replaceState}
          onReset={reset}
          persistenceOk={persistenceOk}
        />
      </main>

      <footer className="app__footer">
        <p>Dati salvati solo in questo browser. Esporta regolarmente per non perderli.</p>
      </footer>
    </div>
  );
}
