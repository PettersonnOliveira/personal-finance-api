import { useMemo } from 'react';
import {
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  PiggyBank,
  Plus,
  ArrowRight,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import type { Transaction } from '../types/finance';
import { formatCurrency, formatDate } from '../utils/format';
import { CategoryDonutChart, MonthlyCashFlowChart } from './Charts';

interface DashboardViewProps {
  balance: number;
  transactions: Transaction[];
  onNewTransaction: () => void;
  onViewAllTransactions: () => void;
}

export function DashboardView({
  balance,
  transactions,
  onNewTransaction,
  onViewAllTransactions,
}: DashboardViewProps) {
  const stats = useMemo(() => {
    let income = 0;
    let expense = 0;
    let incomeCount = 0;
    let expenseCount = 0;

    for (const tx of transactions) {
      const val = Number(tx.amount);
      if (tx.type === 'INCOME') {
        income += val;
        incomeCount++;
      } else {
        expense += val;
        expenseCount++;
      }
    }

    const savingsRate = income > 0 ? ((income - expense) / income) * 100 : 0;
    return { income, expense, incomeCount, expenseCount, savingsRate };
  }, [transactions]);

  const recentTransactions = useMemo(
    () =>
      [...transactions]
        .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
        .slice(0, 6),
    [transactions]
  );

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Saldo Total */}
        <div className="relative overflow-hidden rounded-2xl bg-slate-900 dark:bg-gradient-to-br dark:from-slate-900 dark:to-slate-800 text-white p-5 shadow-lg border border-slate-800">
          <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-emerald-500/20 blur-xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-300 uppercase tracking-wider">
              Saldo Atual
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <p
            className={`mt-3 text-2xl font-bold tracking-tight ${
              balance < 0 ? 'text-rose-400' : 'text-white'
            }`}
          >
            {formatCurrency(balance)}
          </p>
          <p className="mt-1.5 text-xs text-slate-400">
            Calculado em tempo real via API
          </p>
        </div>

        {/* Receitas */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Receitas
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              <ArrowUpRight className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {formatCurrency(stats.income)}
          </p>
          <p className="mt-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            {stats.incomeCount} {stats.incomeCount === 1 ? 'entrada' : 'entradas'} registradas
          </p>
        </div>

        {/* Despesas */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Despesas
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">
              <ArrowDownRight className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {formatCurrency(stats.expense)}
          </p>
          <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400 font-medium">
            {stats.expenseCount} {stats.expenseCount === 1 ? 'saída' : 'saídas'} registradas
          </p>
        </div>

        {/* Taxa de Economia */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Economia
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
              <PiggyBank className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {stats.savingsRate.toFixed(1)}%
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {stats.savingsRate >= 20
              ? 'Excelente ritmo de poupança'
              : stats.savingsRate > 0
              ? 'Saldo positivo no período'
              : 'Despesas superam receitas'}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <MonthlyCashFlowChart transactions={transactions} />
        </div>
        <div className="lg:col-span-5">
          <CategoryDonutChart transactions={transactions} />
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Transações Recentes
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Seus últimos lançamentos financeiros
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onViewAllTransactions}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Ver todas
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onNewTransaction}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Nova transação
            </button>
          </div>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Você ainda não possui transações registradas.
            </p>
            <button
              type="button"
              onClick={onNewTransaction}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Registrar primeira transação
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentTransactions.map((tx) => {
              const isIncome = tx.type === 'INCOME';
              return (
                <div
                  key={tx.id}
                  className="flex items-center justify-between gap-4 px-6 py-3.5 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        isIncome
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                          : 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {isIncome ? (
                        <TrendingUp className="h-4 w-4" />
                      ) : (
                        <TrendingDown className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {tx.description}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-medium text-slate-600 dark:text-slate-300">
                          {tx.categoryName}
                        </span>
                        <span>•</span>
                        <span>{formatDate(tx.date)}</span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-sm font-bold whitespace-nowrap ${
                      isIncome
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {isIncome ? '+' : '-'} {formatCurrency(Number(tx.amount))}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
