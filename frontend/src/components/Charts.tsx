import { useMemo, useState } from 'react';
import type { Transaction, TransactionType } from '../types/finance';
import { formatCurrency, formatMonthShort } from '../utils/format';

interface ChartsProps {
  transactions: Transaction[];
}

const DONUT_COLORS = [
  '#10b981', // emerald
  '#3b82f6', // blue
  '#f59e0b', // amber
  '#ec4899', // pink
  '#8b5cf6', // violet
  '#06b6d4', // cyan
  '#f97316', // orange
  '#64748b', // slate
];

export function MonthlyCashFlowChart({ transactions }: ChartsProps) {
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  const monthlyData = useMemo(() => {
    const map = new Map<string, { income: number; expense: number }>();
    for (const tx of transactions) {
      if (!tx.date) continue;
      const key = tx.date.slice(0, 7); // YYYY-MM
      const entry = map.get(key) ?? { income: 0, expense: 0 };
      if (tx.type === 'INCOME') {
        entry.income += Number(tx.amount);
      } else {
        entry.expense += Number(tx.amount);
      }
      map.set(key, entry);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([month, values]) => ({
        month,
        label: formatMonthShort(month),
        ...values,
      }));
  }, [transactions]);

  const maxVal = useMemo(() => {
    const max = Math.max(
      1,
      ...monthlyData.flatMap((d) => [d.income, d.expense])
    );
    return max * 1.15;
  }, [monthlyData]);

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Fluxo de Caixa Mensal
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Comparativo entre receitas e despesas por mês
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-medium">
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Receitas
          </span>
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
            Despesas
          </span>
        </div>
      </div>

      {monthlyData.length === 0 ? (
        <div className="h-56 flex items-center justify-center text-sm text-slate-400 dark:text-slate-500">
          Adicione transações para visualizar o fluxo mensal.
        </div>
      ) : (
        <div className="relative h-56 flex items-end justify-around gap-3 pt-6 pb-2 border-b border-slate-100 dark:border-slate-800">
          {/* Horizontal guide lines */}
          <div className="pointer-events-none absolute inset-x-0 top-6 bottom-8 flex flex-col justify-between">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="w-full border-t border-dashed border-slate-100 dark:border-slate-800/80"
              />
            ))}
          </div>

          {monthlyData.map((d) => {
            const incomePct = Math.max(2, (d.income / maxVal) * 100);
            const expensePct = Math.max(2, (d.expense / maxVal) * 100);
            const isHovered = hoveredMonth === d.month;

            return (
              <div
                key={d.month}
                onMouseEnter={() => setHoveredMonth(d.month)}
                onMouseLeave={() => setHoveredMonth(null)}
                className="relative flex-1 flex flex-col items-center h-full justify-end group"
              >
                {isHovered && (
                  <div className="absolute -top-2 z-20 -translate-y-full rounded-xl bg-slate-900 dark:bg-slate-800 text-white px-3 py-2 text-xs shadow-xl whitespace-nowrap pointer-events-none border border-slate-700">
                    <p className="font-semibold capitalize mb-1 text-slate-200">{d.label}</p>
                    <p className="text-emerald-400">Receitas: {formatCurrency(d.income)}</p>
                    <p className="text-rose-400">Despesas: {formatCurrency(d.expense)}</p>
                  </div>
                )}

                <div className="relative z-10 flex items-end justify-center gap-1.5 w-full h-[calc(100%-24px)] px-1">
                  <div
                    style={{ height: `${d.income > 0 ? incomePct : 0}%` }}
                    className="w-3.5 sm:w-5 rounded-t-md bg-emerald-500/90 group-hover:bg-emerald-500 transition-all duration-300"
                  />
                  <div
                    style={{ height: `${d.expense > 0 ? expensePct : 0}%` }}
                    className="w-3.5 sm:w-5 rounded-t-md bg-rose-500/90 group-hover:bg-rose-500 transition-all duration-300"
                  />
                </div>
                <span className="mt-2 text-[11px] font-medium text-slate-500 dark:text-slate-400 capitalize">
                  {d.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function CategoryDonutChart({ transactions }: ChartsProps) {
  const [type, setType] = useState<TransactionType>('EXPENSE');
  const [hoveredCat, setHoveredCat] = useState<string | null>(null);

  const { items, total } = useMemo(() => {
    const map = new Map<string, number>();
    let sum = 0;
    for (const tx of transactions) {
      if (tx.type !== type) continue;
      const val = Number(tx.amount);
      sum += val;
      map.set(tx.categoryName, (map.get(tx.categoryName) ?? 0) + val);
    }
    const sorted = Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, value], idx) => ({
        name,
        value,
        percent: sum > 0 ? (value / sum) * 100 : 0,
        color: DONUT_COLORS[idx % DONUT_COLORS.length],
      }));
    return { items: sorted, total: sum };
  }, [transactions, type]);

  // SVG Donut calculations
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let cumulativePercent = 0;

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm flex flex-col">
      <div className="flex items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Por Categoria
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Distribuição dos lançamentos
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-medium">
          <button
            type="button"
            onClick={() => setType('EXPENSE')}
            className={`rounded-lg px-2.5 py-1 transition-all cursor-pointer ${
              type === 'EXPENSE'
                ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-sm'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            Despesas
          </button>
          <button
            type="button"
            onClick={() => setType('INCOME')}
            className={`rounded-lg px-2.5 py-1 transition-all cursor-pointer ${
              type === 'INCOME'
                ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            Receitas
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="flex-1 min-h-48 flex items-center justify-center text-sm text-slate-400 dark:text-slate-500">
          Nenhuma {type === 'EXPENSE' ? 'despesa' : 'receita'} registrada ainda.
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-6 my-auto">
          <div className="relative h-40 w-40 shrink-0">
            <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="18"
                className="text-slate-100 dark:text-slate-800"
              />
              {items.map((item) => {
                const strokeDasharray = `${(item.percent / 100) * circumference} ${circumference}`;
                const strokeDashoffset = -((cumulativePercent / 100) * circumference);
                cumulativePercent += item.percent;
                const isHovered = hoveredCat === item.name;
                return (
                  <circle
                    key={item.name}
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="none"
                    stroke={item.color}
                    strokeWidth={isHovered ? 22 : 18}
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-200 cursor-pointer"
                    onMouseEnter={() => setHoveredCat(item.name)}
                    onMouseLeave={() => setHoveredCat(null)}
                  />
                );
              })}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-3">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                Total
              </span>
              <span className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[100px]">
                {formatCurrency(total)}
              </span>
            </div>
          </div>

          <div className="flex-1 w-full space-y-2.5 max-h-48 overflow-y-auto pr-1">
            {items.map((item) => (
              <div
                key={item.name}
                onMouseEnter={() => setHoveredCat(item.name)}
                onMouseLeave={() => setHoveredCat(null)}
                className={`flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-xs transition-colors ${
                  hoveredCat === item.name ? 'bg-slate-100 dark:bg-slate-800/80' : ''
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                    {item.name}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-slate-400 dark:text-slate-500">
                    {item.percent.toFixed(0)}%
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {formatCurrency(item.value)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
