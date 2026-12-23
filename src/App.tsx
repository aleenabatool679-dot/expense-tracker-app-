import { useCallback, useEffect, useState } from 'react';
import { AddEditScreen } from './components/AddEditScreen';
import { DashboardScreen } from './components/DashboardScreen';
import {
  AppRoute,
  DesktopSidebar,
  MobileBottomNav,
  MobileTopBar,
} from './components/Navigation';
import { Snackbar } from './components/Snackbar';
import { Transaction } from './data/models';
import { TransactionDraft, useExpenseStore } from './state/useExpenseStore';

export default function App() {
  const store = useExpenseStore();
  const [route, setRoute] = useState<AppRoute>(AppRoute.DASHBOARD);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const navigateToDashboard = useCallback(() => {
    setEditingTransaction(null);
    setRoute(AppRoute.DASHBOARD);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToAdd = useCallback(() => {
    setEditingTransaction(null);
    setRoute(AppRoute.ADD_EDIT);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToEdit = useCallback((transaction: Transaction) => {
    setEditingTransaction(transaction);
    setRoute(AppRoute.ADD_EDIT);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSaveTransaction = useCallback(
    async (draft: TransactionDraft) => {
      const result = await store.saveTransaction(draft);
      if (result.ok) {
        setEditingTransaction(null);
        setRoute(AppRoute.DASHBOARD);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return result;
    },
    [store],
  );

  useEffect(() => {
    if (route !== AppRoute.ADD_EDIT) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        navigateToDashboard();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [route, navigateToDashboard]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F4F7F6] dark:bg-[#0B1110] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <DesktopSidebar
        currentRoute={route}
        isEditing={Boolean(editingTransaction)}
        darkMode={store.settings.darkMode}
        onNavigateDashboard={navigateToDashboard}
        onNavigateAdd={navigateToAdd}
        onToggleDarkMode={store.toggleDarkMode}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <MobileTopBar
          darkMode={store.settings.darkMode}
          onNavigateDashboard={navigateToDashboard}
          onToggleDarkMode={store.toggleDarkMode}
        />

        <main className="flex-1">
          {!store.isLoaded ? (
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
              <div className="h-8 w-40 rounded-lg bg-slate-200/80 dark:bg-[#1C2825] animate-pulse" />
              <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 h-52 rounded-2xl bg-slate-200/70 dark:bg-[#131C1A] animate-pulse" />
                <div className="lg:col-span-5 h-44 rounded-2xl bg-slate-200/70 dark:bg-[#131C1A] animate-pulse" />
              </div>
            </div>
          ) : route === AppRoute.DASHBOARD ? (
            <DashboardScreen
              currencyCode={store.settings.currencyCode}
              selectedMonth={store.selectedMonth}
              totalBalance={store.totalBalance}
              monthlyIncome={store.monthlyIncome}
              monthlyExpense={store.monthlyExpense}
              monthlyNet={store.monthlyNet}
              monthlyBudgetLimit={store.monthlyBudgetLimit}
              budgetProgressPercent={store.budgetProgressPercent}
              recentTransactions={store.recentTransactions}
              totalTransactionCount={store.transactions.length}
              categoryBreakdown={store.categoryBreakdown}
              storageError={store.storageError}
              onStepMonth={store.stepMonth}
              onResetMonth={store.resetToCurrentMonth}
              onAddClick={navigateToAdd}
              onEditTransaction={navigateToEdit}
              onDeleteTransaction={store.deleteTransaction}
              onSaveMonthlyBudget={store.setMonthlyBudget}
            />
          ) : (
            <AddEditScreen
              currencyCode={store.settings.currencyCode}
              editingTransaction={editingTransaction}
              onSave={handleSaveTransaction}
              onDelete={store.deleteTransaction}
              onCancel={navigateToDashboard}
            />
          )}
        </main>
      </div>

      <MobileBottomNav
        currentRoute={route}
        isEditing={Boolean(editingTransaction)}
        onNavigateDashboard={navigateToDashboard}
        onNavigateAdd={navigateToAdd}
      />

      <Snackbar
        snackbar={store.snackbar}
        onUndo={store.undoLastDelete}
        onDismiss={store.dismissSnackbar}
      />
    </div>
  );
}
