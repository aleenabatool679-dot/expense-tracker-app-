import { X } from 'lucide-react';
import { SnackbarState } from '../state/useExpenseStore';

interface SnackbarProps {
  snackbar: SnackbarState | null;
  onUndo: () => void;
  onDismiss: () => void;
}

export function Snackbar({ snackbar, onUndo, onDismiss }: SnackbarProps) {
  if (!snackbar) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md animate-snackbar-in flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-lg"
    >
      <span className="text-sm font-medium">{snackbar.message}</span>

      <div className="flex items-center gap-1 shrink-0">
        {snackbar.undoLabel && snackbar.deletedTransaction && (
          <button
            type="button"
            onClick={onUndo}
            className="min-h-[36px] px-3 rounded-lg text-sm font-bold text-[#5EEAD4] dark:text-[#0F766E] hover:bg-white/10 dark:hover:bg-slate-900/10 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5EEAD4]"
          >
            {snackbar.undoLabel}
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-300 dark:text-slate-600 hover:bg-white/10 dark:hover:bg-slate-900/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
