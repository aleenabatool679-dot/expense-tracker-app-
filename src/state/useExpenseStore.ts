import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ExpenseDatabase } from '../data/database';
import {
  AppSettings,
  DEFAULT_SETTINGS,
  getCategoryById,
  PaymentMethod,
  shiftMonthKey,
  toMonthKey,
  Transaction,
  TransactionType,
} from '../data/models';

export interface TransactionDraft {
  id?: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  date: string;
  paymentMethod: PaymentMethod;
  note: string;
}

export interface CategorySummaryItem {
  categoryId: string;
  name: string;
  color: string;
  amount: number;
  percentage: number;
  count: number;
}

export interface SnackbarState {
  message: string;
  undoLabel?: string;
  deletedTransaction?: Transaction;
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `tx_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function sortByDateDesc(list: Transaction[]): Transaction[] {
  return [...list].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return b.createdAt - a.createdAt;
  });
}

/**
 * ViewModel-style state hook managing offline persistence, validation,
 * Undo deletion, theme state, and derived financial summaries.
 * Every total is calculated strictly from saved transactions.
 */
export function useExpenseStore() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Record<string, number>>({});
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [selectedMonth, setSelectedMonth] = useState<string>(() => toMonthKey(new Date()));
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState<SnackbarState | null>(null);

  const snackbarTimerRef = useRef<number | null>(null);

  const showSnackbar = useCallback((next: SnackbarState) => {
    if (snackbarTimerRef.current !== null) {
      window.clearTimeout(snackbarTimerRef.current);
    }
    setSnackbar(next);
    snackbarTimerRef.current = window.setTimeout(() => {
      setSnackbar(null);
      snackbarTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissSnackbar = useCallback(() => {
    if (snackbarTimerRef.current !== null) {
      window.clearTimeout(snackbarTimerRef.current);
      snackbarTimerRef.current = null;
    }
    setSnackbar(null);
  }, []);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      try {
        const [savedTx, savedBudgets, savedSettings] = await Promise.all([
          ExpenseDatabase.getAllTransactions(),
          ExpenseDatabase.getAllBudgets(),
          ExpenseDatabase.getSettings(),
        ]);

        if (!active) return;
        setTransactions(sortByDateDesc(savedTx));
        setBudgets(savedBudgets);
        setSettings(savedSettings);
        setStorageError(null);
      } catch {
        if (!active) return;
        setStorageError('Unable to read saved records on this device.');
      } finally {
        if (active) setIsLoaded(true);
      }
    }

    void hydrate();

    return () => {
      active = false;
      if (snackbarTimerRef.current !== null) {
        window.clearTimeout(snackbarTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.darkMode]);

  const toggleDarkMode = useCallback(async () => {
    const next: AppSettings = { ...settings, darkMode: !settings.darkMode };
    setSettings(next);
    try {
      await ExpenseDatabase.saveSettings(next);
    } catch {
      setStorageError('Could not save display preference.');
    }
  }, [settings]);

  const saveTransaction = useCallback(
    async (draft: TransactionDraft): Promise<{ ok: boolean; error?: string }> => {
      if (!Number.isFinite(draft.amount) || draft.amount <= 0) {
        return { ok: false, error: 'Enter an amount greater than zero.' };
      }

      if (!draft.date || !/^\d{4}-\d{2}-\d{2}$/.test(draft.date)) {
        return { ok: false, error: 'Choose a valid date.' };
      }

      const now = Date.now();
      const existing = draft.id ? transactions.find((t) => t.id === draft.id) : undefined;

      const record: Transaction = {
        id: existing ? existing.id : generateId(),
        amount: Math.round(draft.amount * 100) / 100,
        type: draft.type,
        categoryId: draft.categoryId,
        date: draft.date,
        paymentMethod: draft.paymentMethod,
        note: draft.note.trim().slice(0, 120),
        createdAt: existing ? existing.createdAt : now,
        updatedAt: now,
      };

      try {
        await ExpenseDatabase.upsertTransaction(record);
        setTransactions((prev) => {
          const filtered = prev.filter((item) => item.id !== record.id);
          return sortByDateDesc([record, ...filtered]);
        });
        setSelectedMonth(record.date.slice(0, 7));
        setStorageError(null);
        showSnackbar({
          message: existing ? 'Transaction updated.' : 'Transaction saved.',
        });
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not save this entry. Please try again.' };
      }
    },
    [transactions, showSnackbar],
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      const target = transactions.find((item) => item.id === id);
      if (!target) return;

      try {
        await ExpenseDatabase.deleteTransaction(id);
        setTransactions((prev) => prev.filter((item) => item.id !== id));
        setStorageError(null);
        showSnackbar({
          message: 'Transaction deleted.',
          undoLabel: 'Undo',
          deletedTransaction: target,
        });
      } catch {
        setStorageError('Could not delete this entry.');
      }
    },
    [transactions, showSnackbar],
  );

  const undoLastDelete = useCallback(async () => {
    const target = snackbar?.deletedTransaction;
    if (!target) return;

    dismissSnackbar();
    try {
      await ExpenseDatabase.upsertTransaction(target);
      setTransactions((prev) => sortByDateDesc([target, ...prev.filter((i) => i.id !== target.id)]));
      setStorageError(null);
      showSnackbar({ message: 'Transaction restored.' });
    } catch {
      setStorageError('Could not restore deleted transaction.');
    }
  }, [snackbar, dismissSnackbar, showSnackbar]);

  const setMonthlyBudget = useCallback(
    async (monthKey: string, limit: number): Promise<{ ok: boolean; error?: string }> => {
      if (!Number.isFinite(limit) || limit < 0) {
        return { ok: false, error: 'Budget limit must be a positive number.' };
      }

      const cleanLimit = Math.round(limit * 100) / 100;
      try {
        await ExpenseDatabase.saveMonthlyBudget(monthKey, cleanLimit);
        setBudgets((prev) => {
          const next = { ...prev };
          if (cleanLimit === 0) {
            delete next[monthKey];
          } else {
            next[monthKey] = cleanLimit;
          }
          return next;
        });
        setStorageError(null);
        showSnackbar({
          message: cleanLimit === 0 ? 'Monthly budget cleared.' : 'Monthly budget saved.',
        });
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not save budget limit.' };
      }
    },
    [showSnackbar],
  );

  const stepMonth = useCallback((delta: number) => {
    setSelectedMonth((prev) => shiftMonthKey(prev, delta));
  }, []);

  const resetToCurrentMonth = useCallback(() => {
    setSelectedMonth(toMonthKey(new Date()));
  }, []);

  // Strictly derived totals — zero hardcoded or fake numbers
  const totalBalance = useMemo(() => {
    return transactions.reduce((sum, tx) => {
      return tx.type === TransactionType.INCOME ? sum + tx.amount : sum - tx.amount;
    }, 0);
  }, [transactions]);

  const monthTransactions = useMemo(() => {
    return transactions.filter((tx) => tx.date.startsWith(selectedMonth));
  }, [transactions, selectedMonth]);

  const monthlyIncome = useMemo(() => {
    return monthTransactions
      .filter((tx) => tx.type === TransactionType.INCOME)
      .reduce((sum, tx) => sum + tx.amount, 0);
  }, [monthTransactions]);

  const monthlyExpense = useMemo(() => {
    return monthTransactions
      .filter((tx) => tx.type === TransactionType.EXPENSE)
      .reduce((sum, tx) => sum + tx.amount, 0);
  }, [monthTransactions]);

  const monthlyNet = monthlyIncome - monthlyExpense;
  const monthlyBudgetLimit = budgets[selectedMonth] ?? 0;

  const budgetProgressPercent = useMemo(() => {
    if (monthlyBudgetLimit <= 0) return 0;
    return (monthlyExpense / monthlyBudgetLimit) * 100;
  }, [monthlyExpense, monthlyBudgetLimit]);

  const categoryBreakdown = useMemo<CategorySummaryItem[]>(() => {
    const map = new Map<string, { amount: number; count: number }>();
    for (const tx of monthTransactions) {
      if (tx.type !== TransactionType.EXPENSE) continue;
      const entry = map.get(tx.categoryId) ?? { amount: 0, count: 0 };
      entry.amount += tx.amount;
      entry.count += 1;
      map.set(tx.categoryId, entry);
    }

    if (monthlyExpense <= 0) return [];

    return Array.from(map.entries())
      .map(([categoryId, data]) => {
        const meta = getCategoryById(categoryId);
        return {
          categoryId,
          name: meta.name,
          color: meta.color,
          amount: data.amount,
          percentage: (data.amount / monthlyExpense) * 100,
          count: data.count,
        };
      })
      .sort((a, b) => b.amount - a.amount);
  }, [monthTransactions, monthlyExpense]);

  const recentTransactions = useMemo(() => {
    return monthTransactions.slice(0, 12);
  }, [monthTransactions]);

  return {
    isLoaded,
    storageError,
    transactions,
    monthTransactions,
    recentTransactions,
    selectedMonth,
    stepMonth,
    resetToCurrentMonth,
    settings,
    toggleDarkMode,
    totalBalance,
    monthlyIncome,
    monthlyExpense,
    monthlyNet,
    monthlyBudgetLimit,
    budgetProgressPercent,
    categoryBreakdown,
    saveTransaction,
    deleteTransaction,
    setMonthlyBudget,
    snackbar,
    dismissSnackbar,
    undoLastDelete,
  };
}
