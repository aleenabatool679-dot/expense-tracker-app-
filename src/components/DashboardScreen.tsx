import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Wallet,
} from 'lucide-react';
import {
  formatCurrency,
  formatDisplayDate,
  formatMonthLabel,
  getCategoryById,
  PAYMENT_METHOD_LABELS,
  toMonthKey,
  Transaction,
  TransactionType,
} from '../data/models';
import { CategorySummaryItem } from '../state/useExpenseStore';
import { CategoryIcon } from './CategoryIcon';

interface DashboardScreenProps {
  currencyCode: string;
  selectedMonth: string;
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  monthlyNet: number;
  monthlyBudgetLimit: number;
  budgetProgressPercent: number;
  recentTransactions: Transaction[];
  totalTransactionCount: number;
  categoryBreakdown: CategorySummaryItem[];
  storageError: string | null;
  onStepMonth: (delta: number) => void;
  onResetMonth: () => void;
  onAddClick: () => void;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  onSaveMonthlyBudget: (monthKey: string, limit: number) => Promise<{ ok: boolean; error?: string }>;
}

export function DashboardScreen({
  currencyCode,
  selectedMonth,
  totalBalance,
  monthlyIncome,
  monthlyExpense,
  monthlyNet,
  monthlyBudgetLimit,
  budgetProgressPercent,
  recentTransactions,
  totalTransactionCount,
  categoryBreakdown,
  storageError,
  onStepMonth,
  onResetMonth,
  onAddClick,
  onEditTransaction,
  onDeleteTransaction,
  onSaveMonthlyBudget,
}: DashboardScreenProps) {
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState('');
  const [budgetError, setBudgetError] = useState<string | null>(null);
  const [isSavingBudget, setIsSavingBudget] = useState(false);

  const isCurrentMonth = selectedMonth === toMonthKey(new Date());
  const clampedPercent = Math.min(Math.max(budgetProgressPercent, 0), 100);
  const isOverBudget = monthlyBudgetLimit > 0 && monthlyExpense > monthlyBudgetLimit;
  const isNearBudget = monthlyBudgetLimit > 0 && !isOverBudget && budgetProgressPercent >= 80;
  const remainingBudget = monthlyBudgetLimit - monthlyExpense;

  const openBudgetEditor = () => {
    setBudgetInput(monthlyBudgetLimit > 0 ? String(monthlyBudgetLimit) : '');
    setBudgetError(null);
    setIsEditingBudget(true);
  };

  const handleBudgetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = budgetInput.trim();
    if (!trimmed) {
      setBudgetError('Enter a budget amount greater than zero.');
      return;
    }

    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setBudgetError('Budget limit must be greater than zero.');
      return;
    }

    setIsSavingBudget(true);
    const result = await onSaveMonthlyBudget(selectedMonth, parsed);
    setIsSavingBudget(false);

    if (!result.ok) {
      setBudgetError(result.error ?? 'Could not save budget limit.');
      return;
    }

    setBudgetError(null);
    setIsEditingBudget(false);
  };

  const handleClearBudget = async () => {
    setIsSavingBudget(true);
    await onSaveMonthlyBudget(selectedMonth, 0);
    setIsSavingBudget(false);
    setBudgetError(null);
    setIsEditingBudget(false);
  };

  const budgetBarColor = isOverBudget
    ? 'bg-[#DC2626]'
    : isNearBudget
      ? 'bg-[#D97706]'
      : 'bg-[#0F766E] dark:bg-[#14B8A6]';

  const budgetStatusLabel = isOverBudget
    ? 'Budget exceeded'
    : isNearBudget
      ? 'Approaching limit'
      : 'On track';

  const budgetStatusColor = isOverBudget
    ? 'text-[#DC2626] dark:text-[#FCA5A5]'
    : isNearBudget
      ? 'text-[#B45309] dark:text-[#FCD34D]'
      : 'text-[#0F766E] dark:text-[#5EEAD4]';

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-28 lg:pb-12 animate-subtle-rise">
      {/* Header row with month switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Dashboard
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            All totals are calculated live from your saved transactions.
          </p>
        </div>

        <div className="inline-flex items-center justify-between sm:justify-start gap-1 p-1 rounded-xl bg-white dark:bg-[#131C1A] border border-slate-200/80 dark:border-[#22302D] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onStepMonth(-1)}
            aria-label="Previous month"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1C2825] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            <ChevronLeft size={18} />
          </button>

          <button
            type="button"
            onClick={onResetMonth}
            title={isCurrentMonth ? 'Current month' : 'Jump to current month'}
            className="px-3 min-h-[36px] text-sm font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap hover:bg-slate-100 dark:hover:bg-[#1C2825] rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            {formatMonthLabel(selectedMonth)}
          </button>

          <button
            type="button"
            onClick={() => onStepMonth(1)}
            aria-label="Next month"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1C2825] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {storageError && (
        <div
          role="alert"
          className="mb-6 flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#FEE2E2] dark:bg-[#451A1A] text-[#991B1B] dark:text-[#FECACA] text-sm font-medium"
        >
          <AlertTriangle size={18} className="shrink-0" />
          <span>{storageError}</span>
        </div>
      )}

      {/* Main 2-column responsive grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left primary column */}
        <div className="lg:col-span-7 space-y-6">
          {/* Hero Balance + Monthly Income/Expense card */}
          <section
            aria-label="Balance summary"
            className="rounded-2xl bg-white dark:bg-[#131C1A] border border-slate-200/80 dark:border-[#22302D] p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  Total balance
                </p>
                <p
                  className={`mt-1.5 text-3xl sm:text-[38px] leading-tight font-bold tracking-tight tabular-nums ${
                    totalBalance < 0
                      ? 'text-[#DC2626] dark:text-[#F87171]'
                      : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {totalBalance < 0 ? '-' : ''}
                  {formatCurrency(totalBalance, currencyCode)}
                </p>
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {formatMonthLabel(selectedMonth)} net{' '}
                  <span
                    className={
                      monthlyNet > 0
                        ? 'font-semibold text-[#16A34A] dark:text-[#4ADE80]'
                        : monthlyNet < 0
                          ? 'font-semibold text-[#DC2626] dark:text-[#F87171]'
                          : 'font-medium text-slate-600 dark:text-slate-300'
                    }
                  >
                    {monthlyNet > 0 ? '+' : monthlyNet < 0 ? '-' : ''}
                    {formatCurrency(monthlyNet, currencyCode)}
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={onAddClick}
                className="hidden sm:inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D645E] active:scale-[0.98] text-white text-sm font-semibold transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#131C1A]"
              >
                <Plus size={18} strokeWidth={2.3} />
                <span>Add entry</span>
              </button>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-100 dark:border-[#1E2B28] grid grid-cols-2 gap-4 sm:gap-6">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#DCFCE7] dark:bg-[#14532D]/60 text-[#16A34A] dark:text-[#4ADE80] flex items-center justify-center shrink-0">
                  <ArrowDownLeft size={20} strokeWidth={2.2} />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Income
                  </p>
                  <p className="mt-0.5 text-base sm:text-lg font-bold text-[#16A34A] dark:text-[#4ADE80] tabular-nums truncate">
                    {formatCurrency(monthlyIncome, currencyCode)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#FEE2E2] dark:bg-[#7F1D1D]/50 text-[#DC2626] dark:text-[#F87171] flex items-center justify-center shrink-0">
                  <ArrowUpRight size={20} strokeWidth={2.2} />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Expense
                  </p>
                  <p className="mt-0.5 text-base sm:text-lg font-bold text-[#DC2626] dark:text-[#F87171] tabular-nums truncate">
                    {formatCurrency(monthlyExpense, currencyCode)}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Recent Transactions */}
          <section
            aria-label="Recent transactions"
            className="rounded-2xl bg-white dark:bg-[#131C1A] border border-slate-200/80 dark:border-[#22302D] p-6"
          >
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Recent transactions
              </h2>
              {recentTransactions.length > 0 && (
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                  {recentTransactions.length} {recentTransactions.length === 1 ? 'entry' : 'entries'}
                </span>
              )}
            </div>

            {recentTransactions.length === 0 ? (
              <div className="py-10 px-4 text-center">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F0FDFA] dark:bg-[#134E4A]/50 text-[#0F766E] dark:text-[#5EEAD4] flex items-center justify-center">
                  <Wallet size={26} strokeWidth={1.8} />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">
                  {totalTransactionCount === 0
                    ? 'No transactions yet'
                    : `No entries in ${formatMonthLabel(selectedMonth)}`}
                </h3>
                <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                  {totalTransactionCount === 0
                    ? 'Record your first income or expense in under 10 seconds to start tracking your balance.'
                    : 'Add an entry for this month or switch months above to review earlier records.'}
                </p>
                <button
                  type="button"
                  onClick={onAddClick}
                  className="mt-5 inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#0F766E] hover:bg-[#0D645E] active:scale-[0.98] text-white text-sm font-semibold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#131C1A]"
                >
                  <Plus size={18} strokeWidth={2.3} />
                  <span>Add your first transaction</span>
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-[#1E2B28]">
                {recentTransactions.map((tx) => {
                  const category = getCategoryById(tx.categoryId);
                  const isIncome = tx.type === TransactionType.INCOME;
                  const title = tx.note || category.name;

                  return (
                    <li key={tx.id} className="py-2 first:pt-0 last:pb-0">
                      <div className="flex items-center gap-3 group">
                        <button
                          type="button"
                          onClick={() => onEditTransaction(tx)}
                          className="flex-1 min-w-0 flex items-center gap-3.5 py-2 px-2 -mx-2 rounded-xl hover:bg-slate-50 dark:hover:bg-[#192421] active:bg-slate-100 dark:active:bg-[#1E2B28] transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                        >
                          <span
                            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                            style={{
                              backgroundColor: `${category.color}1A`,
                              color: category.color,
                            }}
                          >
                            <CategoryIcon categoryId={tx.categoryId} size={18} />
                          </span>

                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                              {title}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                              <span>{category.name}</span>
                              <span aria-hidden="true"> · </span>
                              <span>{PAYMENT_METHOD_LABELS[tx.paymentMethod]}</span>
                              <span aria-hidden="true"> · </span>
                              <span>{formatDisplayDate(tx.date)}</span>
                            </p>
                          </div>

                          <span
                            className={`text-sm font-bold tabular-nums whitespace-nowrap shrink-0 ${
                              isIncome
                                ? 'text-[#16A34A] dark:text-[#4ADE80]'
                                : 'text-[#DC2626] dark:text-[#F87171]'
                            }`}
                          >
                            {isIncome ? '+' : '-'}
                            {formatCurrency(tx.amount, currencyCode)}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteTransaction(tx.id)}
                          aria-label={`Delete ${title}`}
                          title="Delete"
                          className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-[#DC2626] hover:bg-[#FEE2E2]/70 dark:hover:bg-[#7F1D1D]/40 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {/* Right secondary column: Monthly Budget + Category Breakdown */}
        <div className="lg:col-span-5 space-y-6">
          {/* Monthly Budget Progress Card */}
          <section
            aria-label="Monthly budget progress"
            className="rounded-2xl bg-white dark:bg-[#131C1A] border border-slate-200/80 dark:border-[#22302D] p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Monthly budget
              </h2>
              {!isEditingBudget && (
                <button
                  type="button"
                  onClick={openBudgetEditor}
                  className="text-xs font-semibold text-[#0F766E] dark:text-[#5EEAD4] hover:underline min-h-[32px] px-1 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded"
                >
                  {monthlyBudgetLimit > 0 ? 'Edit limit' : 'Set limit'}
                </button>
              )}
            </div>

            {isEditingBudget ? (
              <form onSubmit={handleBudgetSubmit} className="mt-4 space-y-3" noValidate>
                <div>
                  <label
                    htmlFor="monthly-budget-input"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Spending limit for {formatMonthLabel(selectedMonth)} ({currencyCode})
                  </label>
                  <input
                    id="monthly-budget-input"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    autoFocus
                    value={budgetInput}
                    onChange={(e) => {
                      setBudgetInput(e.target.value);
                      if (budgetError) setBudgetError(null);
                    }}
                    placeholder="e.g. 50000"
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B1110] border border-slate-200 dark:border-[#2A3B37] text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0F766E] focus:border-transparent"
                  />
                  {budgetError && (
                    <p className="mt-1.5 text-xs font-medium text-[#DC2626] dark:text-[#FCA5A5]">
                      {budgetError}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={isSavingBudget}
                    className="flex-1 min-h-[42px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D645E] text-white text-sm font-semibold transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                  >
                    Save limit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingBudget(false);
                      setBudgetError(null);
                    }}
                    className="min-h-[42px] px-4 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1C2825] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                  >
                    Cancel
                  </button>
                </div>

                {monthlyBudgetLimit > 0 && (
                  <button
                    type="button"
                    onClick={handleClearBudget}
                    disabled={isSavingBudget}
                    className="w-full pt-1 text-xs font-medium text-[#DC2626] dark:text-[#FCA5A5] hover:underline focus-visible:outline-none"
                  >
                    Remove limit for this month
                  </button>
                )}
              </form>
            ) : monthlyBudgetLimit <= 0 ? (
              <div className="mt-3">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No spending limit set for {formatMonthLabel(selectedMonth)}. Add one to track progress and get warnings at 80% and 100%.
                </p>
                <button
                  type="button"
                  onClick={openBudgetEditor}
                  className="mt-4 w-full min-h-[42px] px-4 rounded-xl border border-[#0F766E]/30 dark:border-[#5EEAD4]/30 text-[#0F766E] dark:text-[#5EEAD4] hover:bg-[#F0FDFA] dark:hover:bg-[#134E4A]/40 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                >
                  Set monthly limit
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {formatCurrency(monthlyExpense, currencyCode)}
                  </p>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                    of {formatCurrency(monthlyBudgetLimit, currencyCode)}
                  </p>
                </div>

                <div
                  className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-[#1E2B28] overflow-hidden"
                  role="progressbar"
                  aria-valuenow={Math.round(budgetProgressPercent)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Monthly budget used"
                >
                  <div
                    className={`h-full rounded-full transition-transform duration-300 origin-left ${budgetBarColor}`}
                    style={{
                      width: '100%',
                      transform: `scaleX(${clampedPercent / 100})`,
                    }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className={`font-semibold inline-flex items-center gap-1.5 ${budgetStatusColor}`}>
                    {(isOverBudget || isNearBudget) && <AlertTriangle size={13} />}
                    <span>
                      {budgetStatusLabel} · {Math.round(budgetProgressPercent)}%
                    </span>
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                    {isOverBudget
                      ? `${formatCurrency(Math.abs(remainingBudget), currencyCode)} over`
                      : `${formatCurrency(remainingBudget, currencyCode)} left`}
                  </span>
                </div>
              </div>
            )}
          </section>

          {/* Category Breakdown (live derived from saved month expenses) */}
          <section
            aria-label="Spending by category"
            className="rounded-2xl bg-white dark:bg-[#131C1A] border border-slate-200/80 dark:border-[#22302D] p-6"
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Top spending categories
            </h2>

            {categoryBreakdown.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                Add an expense in {formatMonthLabel(selectedMonth)} to see where your money goes.
              </p>
            ) : (
              <ul className="mt-4 space-y-4">
                {categoryBreakdown.slice(0, 5).map((item) => (
                  <li key={item.categoryId} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: `${item.color}1A`,
                            color: item.color,
                          }}
                        >
                          <CategoryIcon categoryId={item.categoryId} size={14} />
                        </span>
                        <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                          {item.name}
                        </span>
                      </div>

                      <div className="text-right shrink-0 tabular-nums">
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {formatCurrency(item.amount, currencyCode)}
                        </span>
                        <span className="ml-1.5 text-xs text-slate-500 dark:text-slate-400">
                          {Math.round(item.percentage)}%
                        </span>
                      </div>
                    </div>

                    <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-[#1E2B28] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-transform duration-300 origin-left"
                        style={{
                          width: '100%',
                          transform: `scaleX(${Math.min(item.percentage, 100) / 100})`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      {/* Floating Action Button (thumb zone on mobile, clean corner on desktop) */}
      <button
        type="button"
        onClick={onAddClick}
        aria-label="Add transaction"
        className="fixed bottom-20 right-4 lg:bottom-8 lg:right-8 z-30 h-14 px-5 rounded-2xl bg-[#0F766E] hover:bg-[#0D645E] active:scale-[0.97] text-white shadow-lg shadow-[#0F766E]/25 flex items-center gap-2 font-semibold text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0B1110]"
      >
        <Plus size={22} strokeWidth={2.5} />
        <span>Add</span>
      </button>
    </div>
  );
}
