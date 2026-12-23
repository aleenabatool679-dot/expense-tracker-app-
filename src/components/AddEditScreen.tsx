import { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, Check, Trash2 } from 'lucide-react';
import {
  getCategoriesForType,
  PAYMENT_METHOD_LABELS,
  PaymentMethod,
  toLocalDateString,
  Transaction,
  TransactionType,
} from '../data/models';
import { TransactionDraft } from '../state/useExpenseStore';
import { CategoryIcon } from './CategoryIcon';

interface AddEditScreenProps {
  currencyCode: string;
  editingTransaction: Transaction | null;
  onSave: (draft: TransactionDraft) => Promise<{ ok: boolean; error?: string }>;
  onDelete: (id: string) => void;
  onCancel: () => void;
}

const QUICK_ADD_STEPS = [500, 1000, 2000, 5000];
const PAYMENT_METHODS = Object.values(PaymentMethod);

export function AddEditScreen({
  currencyCode,
  editingTransaction,
  onSave,
  onDelete,
  onCancel,
}: AddEditScreenProps) {
  const isEditing = Boolean(editingTransaction);

  const [type, setType] = useState<TransactionType>(
    editingTransaction?.type ?? TransactionType.EXPENSE,
  );
  const [amountInput, setAmountInput] = useState<string>(
    editingTransaction ? String(editingTransaction.amount) : '',
  );
  const [categoryId, setCategoryId] = useState<string>(() => {
    if (editingTransaction) return editingTransaction.categoryId;
    return getCategoriesForType(TransactionType.EXPENSE)[0].id;
  });
  const [date, setDate] = useState<string>(
    editingTransaction?.date ?? toLocalDateString(new Date()),
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    editingTransaction?.paymentMethod ?? PaymentMethod.CASH,
  );
  const [note, setNote] = useState<string>(editingTransaction?.note ?? '');
  const [amountError, setAmountError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync form state when switching between Add and Edit targets
  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmountInput(String(editingTransaction.amount));
      setCategoryId(editingTransaction.categoryId);
      setDate(editingTransaction.date);
      setPaymentMethod(editingTransaction.paymentMethod);
      setNote(editingTransaction.note);
    } else {
      setType(TransactionType.EXPENSE);
      setAmountInput('');
      setCategoryId(getCategoriesForType(TransactionType.EXPENSE)[0].id);
      setDate(toLocalDateString(new Date()));
      setPaymentMethod(PaymentMethod.CASH);
      setNote('');
    }
    setAmountError(null);
    setFormError(null);
  }, [editingTransaction]);

  const categories = getCategoriesForType(type);

  const handleTypeSwitch = (nextType: TransactionType) => {
    if (nextType === type) return;
    setType(nextType);
    const nextCategories = getCategoriesForType(nextType);
    if (!nextCategories.some((c) => c.id === categoryId)) {
      setCategoryId(nextCategories[0].id);
    }
  };

  const handleQuickAdd = (step: number) => {
    const current = Number(amountInput);
    const base = Number.isFinite(current) && current > 0 ? current : 0;
    const nextVal = base + step;
    setAmountInput(String(nextVal));
    setAmountError(null);
  };

  const setRelativeDate = (daysAgo: number) => {
    const target = new Date();
    target.setDate(target.getDate() - daysAgo);
    setDate(toLocalDateString(target));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAmountError(null);
    setFormError(null);

    const trimmed = amountInput.trim();
    if (!trimmed) {
      setAmountError('Please enter an amount.');
      return;
    }

    const parsedAmount = Number(trimmed);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setAmountError('Amount must be greater than zero.');
      return;
    }

    if (!date) {
      setFormError('Please select a date.');
      return;
    }

    setIsSubmitting(true);
    const result = await onSave({
      id: editingTransaction?.id,
      amount: parsedAmount,
      type,
      categoryId,
      date,
      paymentMethod,
      note,
    });
    setIsSubmitting(false);

    if (!result.ok) {
      setFormError(result.error ?? 'Could not save this transaction.');
    }
  };

  const handleDeleteClick = () => {
    if (!editingTransaction) return;
    onDelete(editingTransaction.id);
    onCancel();
  };

  const todayStr = toLocalDateString(new Date());
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterdayStr = toLocalDateString(yesterdayDate);

  return (
    <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 pt-6 pb-28 lg:pb-12 animate-subtle-rise">
      {/* Screen Header */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onCancel}
            aria-label="Back to dashboard"
            className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-[#1C2825] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 truncate">
              {isEditing ? 'Edit transaction' : 'Add transaction'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isEditing
                ? 'Update any detail and save your change.'
                : 'Enter an amount, pick a category, and save.'}
            </p>
          </div>
        </div>

        {isEditing && (
          <button
            type="button"
            onClick={handleDeleteClick}
            aria-label="Delete transaction"
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl text-sm font-semibold text-[#DC2626] dark:text-[#FCA5A5] hover:bg-[#FEE2E2]/80 dark:hover:bg-[#7F1D1D]/40 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
          >
            <Trash2 size={17} />
            <span className="hidden sm:inline">Delete</span>
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Main Entry Card */}
        <section className="rounded-2xl bg-white dark:bg-[#131C1A] border border-slate-200/80 dark:border-[#22302D] p-5 sm:p-6 space-y-6">
          {/* Expense / Income Segmented Toggle */}
          <div
            role="group"
            aria-label="Transaction type"
            className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#0B1110]"
          >
            <button
              type="button"
              onClick={() => handleTypeSwitch(TransactionType.EXPENSE)}
              aria-pressed={type === TransactionType.EXPENSE}
              className={`min-h-[44px] rounded-lg text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] ${
                type === TransactionType.EXPENSE
                  ? 'bg-[#DC2626] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => handleTypeSwitch(TransactionType.INCOME)}
              aria-pressed={type === TransactionType.INCOME}
              className={`min-h-[44px] rounded-lg text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] ${
                type === TransactionType.INCOME
                  ? 'bg-[#16A34A] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Income
            </button>
          </div>

          {/* Large Amount Input */}
          <div>
            <label
              htmlFor="tx-amount"
              className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2"
            >
              Amount
            </label>
            <div
              className={`flex items-center gap-3 px-4 rounded-2xl bg-slate-50 dark:bg-[#0B1110] border transition-colors ${
                amountError
                  ? 'border-[#DC2626] ring-2 ring-[#DC2626]/20'
                  : 'border-slate-200 dark:border-[#2A3B37] focus-within:ring-2 focus-within:ring-[#0F766E] focus-within:border-transparent'
              }`}
            >
              <span className="text-base font-bold text-slate-500 dark:text-slate-400 select-none shrink-0">
                {currencyCode}
              </span>
              <input
                id="tx-amount"
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                autoFocus
                value={amountInput}
                onChange={(e) => {
                  setAmountInput(e.target.value);
                  if (amountError) setAmountError(null);
                }}
                placeholder="0"
                aria-invalid={Boolean(amountError)}
                aria-describedby={amountError ? 'tx-amount-error' : undefined}
                className={`w-full py-4 bg-transparent text-3xl font-bold tabular-nums focus:outline-none placeholder:text-slate-300 dark:placeholder:text-slate-600 ${
                  type === TransactionType.INCOME
                    ? 'text-[#16A34A] dark:text-[#4ADE80]'
                    : 'text-slate-900 dark:text-white'
                }`}
              />
            </div>

            {amountError && (
              <p
                id="tx-amount-error"
                role="alert"
                className="mt-2 text-xs font-semibold text-[#DC2626] dark:text-[#FCA5A5]"
              >
                {amountError}
              </p>
            )}

            {/* Quick amount buttons for faster entry */}
            <div className="mt-3 flex flex-wrap gap-2">
              {QUICK_ADD_STEPS.map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => handleQuickAdd(step)}
                  className="min-h-[36px] px-3 rounded-lg bg-slate-100 dark:bg-[#1C2825] hover:bg-slate-200/80 dark:hover:bg-[#243430] text-xs font-semibold text-slate-700 dark:text-slate-200 tabular-nums transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                >
                  +{step.toLocaleString('en-US')}
                </button>
              ))}
            </div>
          </div>

          {/* Category Picker Grid */}
          <div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2.5">
              Category
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {categories.map((cat) => {
                const selected = cat.id === categoryId;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    aria-pressed={selected}
                    className={`min-h-[48px] flex items-center gap-2.5 px-3 py-2 rounded-xl border text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                      selected
                        ? 'border-[#0F766E] bg-[#F0FDFA] dark:bg-[#134E4A]/50 text-[#0F766E] dark:text-[#99F6E4]'
                        : 'border-slate-200/80 dark:border-[#22302D] hover:bg-slate-50 dark:hover:bg-[#192421] text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <span
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: `${cat.color}1A`,
                        color: cat.color,
                      }}
                    >
                      <CategoryIcon categoryId={cat.id} size={16} />
                    </span>
                    <span className="text-xs font-semibold truncate flex-1">{cat.name}</span>
                    {selected && <Check size={14} className="shrink-0" strokeWidth={2.5} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date Picker + Quick Dates */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <label
                htmlFor="tx-date"
                className="text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Date
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setRelativeDate(0)}
                  className={`min-h-[30px] px-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                    date === todayStr
                      ? 'bg-[#CCFBF1] text-[#0F766E] dark:bg-[#134E4A] dark:text-[#99F6E4]'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1C2825]'
                  }`}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setRelativeDate(1)}
                  className={`min-h-[30px] px-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                    date === yesterdayStr
                      ? 'bg-[#CCFBF1] text-[#0F766E] dark:bg-[#134E4A] dark:text-[#99F6E4]'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1C2825]'
                  }`}
                >
                  Yesterday
                </button>
              </div>
            </div>

            <div className="relative">
              <Calendar
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[46px] pl-10 pr-3.5 rounded-xl bg-slate-50 dark:bg-[#0B1110] border border-slate-200 dark:border-[#2A3B37] text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0F766E] focus:border-transparent"
              />
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
              Payment method
            </p>
            <div className="flex flex-wrap gap-2">
              {PAYMENT_METHODS.map((method) => {
                const active = paymentMethod === method;
                return (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    aria-pressed={active}
                    className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                      active
                        ? 'border-[#0F766E] bg-[#0F766E] text-white'
                        : 'border-slate-200 dark:border-[#2A3B37] bg-slate-50 dark:bg-[#0B1110] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1C2825]'
                    }`}
                  >
                    {PAYMENT_METHOD_LABELS[method]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Note */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="tx-note"
                className="text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Note <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <span className="text-xs text-slate-400 tabular-nums">{note.length}/120</span>
            </div>
            <input
              id="tx-note"
              type="text"
              maxLength={120}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Lunch, electricity bill, monthly salary"
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B1110] border border-slate-200 dark:border-[#2A3B37] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0F766E] focus:border-transparent"
            />
          </div>

          {formError && (
            <p role="alert" className="text-sm font-medium text-[#DC2626] dark:text-[#FCA5A5]">
              {formError}
            </p>
          )}
        </section>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row-reverse gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:flex-1 min-h-[50px] px-6 rounded-xl bg-[#0F766E] hover:bg-[#0D645E] active:scale-[0.98] text-white text-sm font-bold shadow-sm transition-all disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0B1110]"
          >
            {isSubmitting
              ? 'Saving...'
              : isEditing
                ? 'Update transaction'
                : 'Save transaction'}
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="w-full sm:w-auto min-h-[50px] px-6 rounded-xl border border-slate-200 dark:border-[#22302D] bg-white dark:bg-[#131C1A] hover:bg-slate-50 dark:hover:bg-[#1C2825] text-slate-700 dark:text-slate-200 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
