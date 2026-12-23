export enum TransactionType {
  EXPENSE = 'EXPENSE',
  INCOME = 'INCOME',
}

export enum PaymentMethod {
  CASH = 'CASH',
  BANK_TRANSFER = 'BANK_TRANSFER',
  CARD = 'CARD',
  JAZZCASH = 'JAZZCASH',
  EASYPAISA = 'EASYPAISA',
  OTHER = 'OTHER',
}

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  date: string; // YYYY-MM-DD
  paymentMethod: PaymentMethod;
  note: string;
  createdAt: number;
  updatedAt: number;
}

export interface CategoryOption {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
}

export interface MonthlyBudget {
  monthKey: string; // YYYY-MM
  limit: number;
}

export interface AppSettings {
  currencyCode: string;
  darkMode: boolean;
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  [PaymentMethod.CASH]: 'Cash',
  [PaymentMethod.BANK_TRANSFER]: 'Bank Transfer',
  [PaymentMethod.CARD]: 'Card',
  [PaymentMethod.JAZZCASH]: 'JazzCash',
  [PaymentMethod.EASYPAISA]: 'EasyPaisa',
  [PaymentMethod.OTHER]: 'Other',
};

export const DEFAULT_CATEGORIES: CategoryOption[] = [
  // Expense categories
  { id: 'food', name: 'Food & Dining', type: TransactionType.EXPENSE, color: '#EA580C' },
  { id: 'groceries', name: 'Groceries', type: TransactionType.EXPENSE, color: '#16A34A' },
  { id: 'transport', name: 'Transport', type: TransactionType.EXPENSE, color: '#0284C7' },
  { id: 'bills', name: 'Bills & Utilities', type: TransactionType.EXPENSE, color: '#D97706' },
  { id: 'rent', name: 'Rent & Housing', type: TransactionType.EXPENSE, color: '#7C3AED' },
  { id: 'shopping', name: 'Shopping', type: TransactionType.EXPENSE, color: '#DB2777' },
  { id: 'health', name: 'Health', type: TransactionType.EXPENSE, color: '#DC2626' },
  { id: 'education', name: 'Education', type: TransactionType.EXPENSE, color: '#2563EB' },
  { id: 'entertainment', name: 'Entertainment', type: TransactionType.EXPENSE, color: '#0D9488' },
  { id: 'expense_other', name: 'Other', type: TransactionType.EXPENSE, color: '#64748B' },

  // Income categories
  { id: 'salary', name: 'Salary', type: TransactionType.INCOME, color: '#16A34A' },
  { id: 'freelance', name: 'Freelance', type: TransactionType.INCOME, color: '#0F766E' },
  { id: 'business', name: 'Business', type: TransactionType.INCOME, color: '#0284C7' },
  { id: 'investment', name: 'Investment', type: TransactionType.INCOME, color: '#7C3AED' },
  { id: 'gift', name: 'Gift', type: TransactionType.INCOME, color: '#DB2777' },
  { id: 'refund', name: 'Refund', type: TransactionType.INCOME, color: '#D97706' },
  { id: 'income_other', name: 'Other', type: TransactionType.INCOME, color: '#64748B' },
];

export const DEFAULT_SETTINGS: AppSettings = {
  currencyCode: 'PKR',
  darkMode: false,
};

export function getCategoryById(id: string): CategoryOption {
  return (
    DEFAULT_CATEGORIES.find((cat) => cat.id === id) ?? {
      id: 'unknown',
      name: 'Other',
      type: TransactionType.EXPENSE,
      color: '#64748B',
    }
  );
}

export function getCategoriesForType(type: TransactionType): CategoryOption[] {
  return DEFAULT_CATEGORIES.filter((cat) => cat.type === type);
}

export function toLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function toMonthKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function formatMonthLabel(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const date = new Date(Number(yearStr), Number(monthStr) - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function shiftMonthKey(monthKey: string, delta: number): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const date = new Date(Number(yearStr), Number(monthStr) - 1 + delta, 1);
  return toMonthKey(date);
}

export function formatDisplayDate(dateStr: string): string {
  const today = toLocalDateString(new Date());
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = toLocalDateString(yesterdayDate);

  if (dateStr === today) return 'Today';
  if (dateStr === yesterday) return 'Yesterday';

  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  const parsed = new Date(Number(yearStr), Number(monthStr) - 1, Number(dayStr));
  if (Number.isNaN(parsed.getTime())) return dateStr;

  const sameYear = parsed.getFullYear() === new Date().getFullYear();
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}

export function formatCurrency(amount: number, currencyCode: string = 'PKR'): string {
  const isWhole = Math.abs(amount - Math.round(amount)) < 0.005;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));

  return `${currencyCode} ${formatted}`;
}
