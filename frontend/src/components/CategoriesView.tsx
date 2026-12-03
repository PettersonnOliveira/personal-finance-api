import { useMemo } from 'react';
import { Plus, Trash2, Tag, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import type { Category, Transaction, TransactionType } from '../types/finance';
import { formatCurrency } from '../utils/format';

interface CategoriesViewProps {
  categories: Category[];
  transactions: Transaction[];
  onNew: (type?: TransactionType) => void;
  onDelete: (cat: Category) => void;
}

export function CategoriesView({
  categories,
  transactions,
  onNew,
  onDelete,
}: CategoriesViewProps) {
  const statsByCategory = useMemo(() => {
    const map = new Map<string, { count: number; total: number }>();
    for (const tx of transactions) {
      const current = map.get(tx.categoryName) ?? { count: 0, total: 0 };
      current.count += 1;
      current.total += Number(tx.amount);
      map.set(tx.categoryName, current);
    }
    return map;
  }, [transactions]);

  const incomeCategories = categories.filter((c) => c.type === 'INCOME');
  const expenseCategories = categories.filter((c) => c.type === 'EXPENSE');

  const renderGroup = (
    title: string,
    type: TransactionType,
    items: Category[]
  ) => {
    const isIncome = type === 'INCOME';
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isIncome ? (
              <ArrowUpCircle className="h-5 w-5 text-emerald-500" />
            ) : (
              <ArrowDownCircle className="h-5 w-5 text-rose-500" />
            )}
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {title}
            </h3>
            <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
              {items.length}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNew(type)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Adicionar
          </button>
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-400 dark:text-slate-500">
            Nenhuma categoria de {isIncome ? 'receita' : 'despesa'} cadastrada.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((cat) => {
              const stat = statsByCategory.get(cat.name) ?? { count: 0, total: 0 };
              return (
                <div
                  key={cat.id}
                  className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-all"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          isIncome
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                            : 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        <Tag className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-semibold text-slate-900 dark:text-white truncate">
                          {cat.name}
                        </h4>
                        <span
                          className={`text-[11px] font-semibold uppercase tracking-wider ${
                            isIncome
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {isIncome ? 'Receita' : 'Despesa'}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDelete(cat)}
                      title="Excluir categoria"
                      className="rounded-lg p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">
                      {stat.count} {stat.count === 1 ? 'lançamento' : 'lançamentos'}
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {formatCurrency(stat.total)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Gerenciar Categorias
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Organize suas receitas e despesas em categorias personalizadas
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNew('EXPENSE')}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Nova Categoria
        </button>
      </div>

      {renderGroup('Categorias de Despesa', 'EXPENSE', expenseCategories)}
      {renderGroup('Categorias de Receita', 'INCOME', incomeCategories)}
    </div>
  );
}
