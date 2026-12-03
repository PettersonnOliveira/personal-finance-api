import { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  ArrowLeftRight,
  Tags,
  LogOut,
  TrendingUp,
  Sun,
  Moon,
  Plus,
  RefreshCw,
  Menu,
  X,
  Loader2,
} from 'lucide-react';
import {
  categoryApi,
  setOnUnauthorized,
  setColdStartHandlers,
  transactionApi,
} from './services/api';
import type {
  AuthResponse,
  AuthUser,
  Category,
  CategoryRequest,
  Transaction,
  TransactionRequest,
  TransactionType,
} from './types/finance';
import { getInitials } from './utils/format';
import { AuthPage } from './components/AuthPage';
import { DashboardView } from './components/DashboardView';
import { TransactionsView } from './components/TransactionsView';
import { CategoriesView } from './components/CategoriesView';
import { TransactionModal } from './components/TransactionModal';
import { CategoryModal } from './components/CategoryModal';
import { ConfirmModal } from './components/ConfirmModal';
import { ToastContainer, type ToastItem } from './components/Toast';
import { ColdStartBanner } from './components/ColdStartBanner';

type Tab = 'dashboard' | 'transactions' | 'categories';

function loadStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem('finflow_user');
    const token = localStorage.getItem('finflow_token');
    if (!raw || !token) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function App() {
  const [user, setUser] = useState<AuthUser | null>(loadStoredUser);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('finflow_theme') === 'dark';
  });

  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [balance, setBalance] = useState<number>(0);
  const [loadingData, setLoadingData] = useState(false);

  // Modals
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [catModalType, setCatModalType] = useState<TransactionType>('EXPENSE');

  const [confirmTarget, setConfirmTarget] = useState<
    | { kind: 'transaction'; item: Transaction }
    | { kind: 'category'; item: Category }
    | null
  >(null);
  const [deleting, setDeleting] = useState(false);

  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback((type: 'success' | 'error', message: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('finflow_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const handleLogout = useCallback((expired = false) => {
    localStorage.removeItem('finflow_token');
    localStorage.removeItem('finflow_user');
    setUser(null);
    setTransactions([]);
    setCategories([]);
    setBalance(0);
    if (expired) {
      addToast('error', 'Sua sessão expirou. Faça login novamente.');
    }
  }, [addToast]);

  useEffect(() => {
    setOnUnauthorized(() => handleLogout(true));
  }, [handleLogout]);

  const [coldStartVisible, setColdStartVisible] = useState(false);
  const [coldStartSeconds, setColdStartSeconds] = useState(50);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    const stopCountdown = () => {
      if (interval !== null) {
        clearInterval(interval);
        interval = null;
      }
    };
    setColdStartHandlers(
      () => {
        setColdStartSeconds(50);
        setColdStartVisible(true);
        stopCountdown();
        interval = setInterval(() => {
          setColdStartSeconds((s) => Math.max(0, s - 1));
        }, 1000);
      },
      () => {
        stopCountdown();
        setColdStartVisible(false);
      }
    );
    return () => {
      setColdStartHandlers(null, null);
      stopCountdown();
    };
  }, []);

  const fetchAllData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [txList, catList, bal] = await Promise.all([
        transactionApi.listAll(),
        categoryApi.listAll(),
        transactionApi.getBalance(),
      ]);
      setTransactions(txList);
      setCategories(catList);
      setBalance(Number(bal ?? 0));
    } catch (err) {
      addToast(
        'error',
        err instanceof Error ? err.message : 'Erro ao carregar dados financeiros.'
      );
    } finally {
      setLoadingData(false);
    }
  }, [addToast]);

  useEffect(() => {
    if (user) {
      fetchAllData();
    }
  }, [user, fetchAllData]);

  const handleAuthSuccess = (auth: AuthResponse) => {
    const { token, ...authUser } = auth;
    localStorage.setItem('finflow_token', token);
    localStorage.setItem('finflow_user', JSON.stringify(authUser));
    setUser(authUser);
    addToast('success', `Bem-vindo(a), ${authUser.name}!`);
  };

  const handleSaveTransaction = async (
    payload: TransactionRequest,
    editingId?: number
  ) => {
    if (editingId) {
      await transactionApi.update(editingId, { ...payload, id: editingId });
      addToast('success', 'Transação atualizada com sucesso!');
    } else {
      await transactionApi.create(payload);
      addToast('success', 'Transação registrada com sucesso!');
    }
    await fetchAllData();
  };

  const handleCreateCategory = async (payload: CategoryRequest): Promise<Category> => {
    const created = await categoryApi.create(payload);
    setCategories((prev) => [...prev, created]);
    addToast('success', `Categoria "${created.name}" criada!`);
    return created;
  };

  const handleConfirmDelete = async () => {
    if (!confirmTarget) return;
    setDeleting(true);
    try {
      if (confirmTarget.kind === 'transaction') {
        await transactionApi.delete(confirmTarget.item.id);
        addToast('success', 'Transação excluída.');
        await fetchAllData();
      } else {
        await categoryApi.delete(confirmTarget.item.id);
        setCategories((prev) => prev.filter((c) => c.id !== confirmTarget.item.id));
        addToast('success', 'Categoria excluída.');
      }
      setConfirmTarget(null);
    } catch (err) {
      addToast(
        'error',
        err instanceof Error
          ? err.message
          : 'Não foi possível excluir. Verifique se há transações vinculadas.'
      );
    } finally {
      setDeleting(false);
    }
  };

  if (!user) {
    return (
      <>
        <AuthPage
          onSuccess={handleAuthSuccess}
          darkMode={darkMode}
          onToggleDark={() => setDarkMode((d) => !d)}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <ColdStartBanner visible={coldStartVisible} secondsLeft={coldStartSeconds} />
      </>
    );
  }

  const navItems: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: 'Visão Geral', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transações', icon: ArrowLeftRight },
    { id: 'categories', label: 'Categorias', icon: Tags },
  ];

  const pageTitle =
    activeTab === 'dashboard'
      ? 'Visão Geral'
      : activeTab === 'transactions'
      ? 'Transações'
      : 'Categorias';

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="h-16 px-6 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-md shadow-emerald-600/25">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight">FinFlow</span>
              <span className="block text-[10px] font-medium text-slate-400 -mt-1">
                Personal Finance
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-5 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    active ? 'text-emerald-600 dark:text-emerald-400' : ''
                  }`}
                />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Bottom User Card */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 dark:bg-emerald-600 text-xs font-bold text-white">
              {getInitials(user.name)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                {user.name}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {user.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleLogout(false)}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 dark:hover:border-rose-900 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sair da conta
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden rounded-xl p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Abrir menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={fetchAllData}
              disabled={loadingData}
              title="Atualizar dados"
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${loadingData ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              title={darkMode ? 'Modo claro' : 'Modo escuro'}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {darkMode ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingTx(null);
                setTxModalOpen(true);
              }}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Nova Transação
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {loadingData && transactions.length === 0 && categories.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center gap-3 text-slate-400">
              <Loader2 className="h-7 w-7 animate-spin text-emerald-500" />
              <p className="text-sm font-medium">Carregando seus dados financeiros...</p>
            </div>
          ) : activeTab === 'dashboard' ? (
            <DashboardView
              balance={balance}
              transactions={transactions}
              onNewTransaction={() => {
                setEditingTx(null);
                setTxModalOpen(true);
              }}
              onViewAllTransactions={() => setActiveTab('transactions')}
            />
          ) : activeTab === 'transactions' ? (
            <TransactionsView
              transactions={transactions}
              categories={categories}
              onNew={() => {
                setEditingTx(null);
                setTxModalOpen(true);
              }}
              onEdit={(tx) => {
                setEditingTx(tx);
                setTxModalOpen(true);
              }}
              onDelete={(tx) => setConfirmTarget({ kind: 'transaction', item: tx })}
            />
          ) : (
            <CategoriesView
              categories={categories}
              transactions={transactions}
              onNew={(t) => {
                setCatModalType(t ?? 'EXPENSE');
                setCatModalOpen(true);
              }}
              onDelete={(cat) => setConfirmTarget({ kind: 'category', item: cat })}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <TransactionModal
        open={txModalOpen}
        editing={editingTx}
        categories={categories}
        onClose={() => {
          setTxModalOpen(false);
          setEditingTx(null);
        }}
        onSave={handleSaveTransaction}
        onQuickCreateCategory={handleCreateCategory}
      />

      <CategoryModal
        open={catModalOpen}
        defaultType={catModalType}
        onClose={() => setCatModalOpen(false)}
        onSubmit={async (payload) => {
          await handleCreateCategory(payload);
        }}
      />

      <ConfirmModal
        open={confirmTarget !== null}
        title={
          confirmTarget?.kind === 'transaction'
            ? 'Excluir transação?'
            : 'Excluir categoria?'
        }
        description={
          confirmTarget?.kind === 'transaction'
            ? `Tem certeza que deseja excluir "${confirmTarget.item.description}"? O saldo será recalculado automaticamente.`
            : `Tem certeza que deseja excluir a categoria "${confirmTarget?.item.name}"?`
        }
        loading={deleting}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      <ColdStartBanner visible={coldStartVisible} secondsLeft={coldStartSeconds} />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
