import { LayoutDashboard, Moon, PlusCircle, Sun } from 'lucide-react';
import { AppIcon } from './AppIcon';
import { InstallAppButton } from './InstallAppButton';

export enum AppRoute {
  DASHBOARD = 'DASHBOARD',
  ADD_EDIT = 'ADD_EDIT',
}

interface NavigationProps {
  currentRoute: AppRoute;
  isEditing: boolean;
  darkMode: boolean;
  onNavigateDashboard: () => void;
  onNavigateAdd: () => void;
  onToggleDarkMode: () => void;
}

export function DesktopSidebar({
  currentRoute,
  isEditing,
  darkMode,
  onNavigateDashboard,
  onNavigateAdd,
  onToggleDarkMode,
}: NavigationProps) {
  return (
    <aside
      aria-label="Primary navigation"
      className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-white dark:bg-[#131C1A] border-r border-slate-200/80 dark:border-[#22302D] px-4 py-6"
    >
      <button
        type="button"
        onClick={onNavigateDashboard}
        className="flex items-center gap-3 px-2 py-1 text-left rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
      >
        <AppIcon size={36} className="shrink-0" />
        <span className="text-[19px] font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
          PocketLedger
        </span>
      </button>

      <nav className="mt-8 flex-1 space-y-1.5">
        <button
          type="button"
          onClick={onNavigateDashboard}
          aria-current={currentRoute === AppRoute.DASHBOARD ? 'page' : undefined}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
            currentRoute === AppRoute.DASHBOARD
              ? 'bg-[#CCFBF1]/80 text-[#0F766E] dark:bg-[#134E4A]/70 dark:text-[#99F6E4]'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1C2825] hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <LayoutDashboard size={19} strokeWidth={2} className="shrink-0" />
          <span>Dashboard</span>
        </button>

        <button
          type="button"
          onClick={onNavigateAdd}
          aria-current={currentRoute === AppRoute.ADD_EDIT ? 'page' : undefined}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
            currentRoute === AppRoute.ADD_EDIT
              ? 'bg-[#CCFBF1]/80 text-[#0F766E] dark:bg-[#134E4A]/70 dark:text-[#99F6E4]'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1C2825] hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <PlusCircle size={19} strokeWidth={2} className="shrink-0" />
          <span>{isEditing && currentRoute === AppRoute.ADD_EDIT ? 'Edit entry' : 'Add entry'}</span>
        </button>
      </nav>

      <div className="pt-4 border-t border-slate-200/80 dark:border-[#22302D] space-y-2">
        <InstallAppButton variant="sidebar" />

        <button
          type="button"
          onClick={onToggleDarkMode}
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1C2825] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
        >
          <span className="flex items-center gap-3">
            {darkMode ? <Sun size={18} strokeWidth={1.9} /> : <Moon size={18} strokeWidth={1.9} />}
            <span>{darkMode ? 'Light mode' : 'Dark mode'}</span>
          </span>
        </button>

        <p className="px-3.5 pt-1 text-xs text-slate-500 dark:text-slate-400">
          Offline storage · No account needed
        </p>
      </div>
    </aside>
  );
}

export function MobileTopBar({
  darkMode,
  onNavigateDashboard,
  onToggleDarkMode,
}: Pick<NavigationProps, 'darkMode' | 'onNavigateDashboard' | 'onToggleDarkMode'>) {
  return (
    <header className="lg:hidden sticky top-0 z-30 h-14 flex items-center justify-between px-4 bg-[#F4F7F6]/90 dark:bg-[#0B1110]/90 backdrop-blur-md border-b border-slate-200/70 dark:border-[#22302D]">
      <button
        type="button"
        onClick={onNavigateDashboard}
        className="flex items-center gap-2.5 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded-lg"
      >
        <AppIcon size={30} className="shrink-0" />
        <span className="text-[17px] font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
          PocketLedger
        </span>
      </button>

      <div className="flex items-center gap-1.5">
        <InstallAppButton variant="compact" />
        <button
          type="button"
          onClick={onToggleDarkMode}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-[#1C2825] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
        >
          {darkMode ? <Sun size={19} strokeWidth={1.9} /> : <Moon size={19} strokeWidth={1.9} />}
        </button>
      </div>
    </header>
  );
}

export function MobileBottomNav({
  currentRoute,
  isEditing,
  onNavigateDashboard,
  onNavigateAdd,
}: Omit<NavigationProps, 'darkMode' | 'onToggleDarkMode'>) {
  return (
    <nav
      aria-label="Bottom navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 dark:bg-[#131C1A]/95 backdrop-blur-md border-t border-slate-200/80 dark:border-[#22302D] grid grid-cols-2 items-center px-4"
    >
      <button
        type="button"
        onClick={onNavigateDashboard}
        aria-current={currentRoute === AppRoute.DASHBOARD ? 'page' : undefined}
        className={`flex flex-col items-center justify-center gap-1 min-h-[48px] rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
          currentRoute === AppRoute.DASHBOARD
            ? 'text-[#0F766E] dark:text-[#5EEAD4]'
            : 'text-slate-500 dark:text-slate-400'
        }`}
      >
        <LayoutDashboard size={20} strokeWidth={currentRoute === AppRoute.DASHBOARD ? 2.3 : 1.8} />
        <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">Dashboard</span>
      </button>

      <button
        type="button"
        onClick={onNavigateAdd}
        aria-current={currentRoute === AppRoute.ADD_EDIT ? 'page' : undefined}
        className={`flex flex-col items-center justify-center gap-1 min-h-[48px] rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
          currentRoute === AppRoute.ADD_EDIT
            ? 'text-[#0F766E] dark:text-[#5EEAD4]'
            : 'text-slate-500 dark:text-slate-400'
        }`}
      >
        <PlusCircle size={20} strokeWidth={currentRoute === AppRoute.ADD_EDIT ? 2.3 : 1.8} />
        <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
          {isEditing && currentRoute === AppRoute.ADD_EDIT ? 'Edit' : 'Add'}
        </span>
      </button>
    </nav>
  );
}
