# Il mio budget — Gestione capitale personale

Web app per gestire il capitale personale suddividendo automaticamente ogni
entrata in quattro sezioni: **Da spendere (20%)**, **Fondo vacanze (10%)**,
**Investi (40%)**, **Risparmio (30%)**.

Saldo iniziale: **180,00 € in Da spendere**, le altre a zero.

Stack: **React 18 + Vite 5 + TypeScript** (strict). Nessun backend.

---

## Avvio rapido

```bash
npm install
npm run dev       # sviluppo → http://localhost:5173
npm run build     # build produzione → dist/
npm run test      # 16 test unitari
```

## Deploy su GitHub Pages

Il file `.github/workflows/deploy.yml` è già incluso. Basta:

1. Caricare il progetto su una repo GitHub
2. Settings → Pages → Source: **GitHub Actions**
3. A ogni push, il deploy è automatico

---

## Struttura file

```
├── .github/workflows/deploy.yml
├── index.html
├── package.json
├── tsconfig.json / tsconfig.node.json
├── vite.config.ts
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── styles/app.css
    ├── lib/                  # logica pura, zero React
    │   ├── types.ts
    │   ├── money.ts          # parsing, formattazione, split esatto
    │   ├── finance.ts        # stato iniziale, entrate, spese
    │   ├── storage.ts        # localStorage con validazione
    │   ├── export.ts         # export/import JSON
    │   ├── series.ts         # aggregazione settimanale patrimonio
    │   ├── finance.test.ts
    │   └── series.test.ts
    ├── hooks/
    │   └── useBudget.ts
    └── components/
        ├── Dashboard.tsx
        ├── IncomeForm.tsx
        ├── ExpenseForm.tsx
        ├── History.tsx
        ├── PatrimonyChart.tsx
        └── DataControls.tsx
```
