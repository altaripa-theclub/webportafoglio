import { useMemo, useState } from 'react';
import type { Movement } from '../lib/types';
import { weeklyPatrimony } from '../lib/series';
import { formatEuro } from '../lib/money';

interface Props {
  movements: Movement[];
}

const W = 720;
const H = 280;
const PAD = { top: 24, right: 16, bottom: 36, left: 68 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;

export function PatrimonyChart({ movements }: Props) {
  const points = useMemo(() => weeklyPatrimony(movements), [movements]);
  const [hover, setHover] = useState<number | null>(null);

  if (points.length < 2) {
    return (
      <section className="panel" aria-labelledby="chart-heading">
        <h2 id="chart-heading" className="panel__title">Andamento del patrimonio</h2>
        <p className="empty">Aggiungi qualche movimento per vedere l'andamento settimanale.</p>
      </section>
    );
  }

  const values = points.map((p) => p.totalCents);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const span = rawMax - rawMin || Math.max(rawMax * 0.1, 1000);
  const yMin = Math.max(0, rawMin - span * 0.12);
  const yMax = rawMax + span * 0.12;

  const x = (i: number) =>
    PAD.left + (points.length === 1 ? PLOT_W / 2 : (i / (points.length - 1)) * PLOT_W);
  const y = (v: number) => PAD.top + (1 - (v - yMin) / (yMax - yMin)) * PLOT_H;

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(p.totalCents)}`).join(' ');
  const areaPath =
    `M${x(0)},${y(yMin)} ` +
    points.map((p, i) => `L${x(i)},${y(p.totalCents)}`).join(' ') +
    ` L${x(points.length - 1)},${y(yMin)} Z`;

  const ticks = [yMin, (yMin + yMax) / 2, yMax];
  const labelStep = Math.max(1, Math.ceil(points.length / 6));

  const first = points[0];
  const lastPt = points[points.length - 1];
  const delta = lastPt.totalCents - first.totalCents;

  return (
    <section className="panel" aria-labelledby="chart-heading">
      <h2 id="chart-heading" className="panel__title">
        Andamento del patrimonio <span className="panel__count">(settimanale)</span>
      </h2>
      <p className="panel__hint">
        Da {formatEuro(first.totalCents)} a {formatEuro(lastPt.totalCents)} ·{' '}
        {delta >= 0 ? '+' : '−'}{formatEuro(Math.abs(delta))} su {points.length} settimane
      </p>

      <div className="chart-wrap">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="chart"
          role="img"
          aria-label={`Grafico andamento patrimonio da ${formatEuro(first.totalCents)} a ${formatEuro(lastPt.totalCents)} in ${points.length} settimane.`}
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--green)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--green)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {ticks.map((t, i) => (
            <g key={i}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="chart__grid" />
              <text x={PAD.left - 8} y={y(t) + 4} className="chart__ylabel" textAnchor="end">
                {formatEuro(Math.round(t))}
              </text>
            </g>
          ))}

          <path d={areaPath} fill="url(#areaFill)" />
          <path d={linePath} className="chart__line" fill="none" />

          {points.map((p, i) => (
            <g key={p.weekStartMs}>
              {(i % labelStep === 0 || i === points.length - 1) && (
                <text x={x(i)} y={H - 10} className="chart__xlabel" textAnchor="middle">
                  {p.label}
                </text>
              )}
              <circle
                cx={x(i)}
                cy={y(p.totalCents)}
                r={hover === i ? 5 : 3}
                className="chart__dot"
                tabIndex={0}
                role="button"
                aria-label={`Settimana ${p.label}: ${formatEuro(p.totalCents)}`}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                onClick={() => setHover((h) => (h === i ? null : i))}
              />
            </g>
          ))}

          {hover !== null && (
            <g className="chart__tip" pointerEvents="none">
              <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={H - PAD.bottom} className="chart__guide" />
              {(() => {
                const tipW = 120;
                const cx = x(hover);
                const tx = Math.min(Math.max(cx - tipW / 2, PAD.left), W - PAD.right - tipW);
                return (
                  <g transform={`translate(${tx}, ${PAD.top})`}>
                    <rect width={tipW} height={42} rx={6} className="chart__tipbox" />
                    <text x={10} y={17} className="chart__tipweek">{points[hover].label}</text>
                    <text x={10} y={34} className="chart__tipval">{formatEuro(points[hover].totalCents)}</text>
                  </g>
                );
              })()}
            </g>
          )}
        </svg>
      </div>
    </section>
  );
}
