import { BookOpen, CalendarClock, CheckSquare, LayoutDashboard, RotateCcw, X } from 'lucide-react';
import { NavView } from '../types/study';
import { formatHoursDecimal } from '../utils/dates';

interface SidebarProps {
  activeView: NavView;
  onSelectView: (view: NavView) => void;
  weeklyMinutes: number;
  weeklyTargetHours: number;
  pendingTaskCount: number;
  subjectCount: number;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onResetSampleData: () => void;
}

const NAV_ITEMS = [
  { id: NavView.Overview, label: 'Overview', icon: LayoutDashboard },
  { id: NavView.Subjects, label: 'Subjects', icon: BookOpen },
  { id: NavView.Tasks, label: 'Tasks & Deadlines', icon: CheckSquare },
  { id: NavView.Sessions, label: 'Study Log', icon: CalendarClock },
] as const;

export function Sidebar({
  activeView,
  onSelectView,
  weeklyMinutes,
  weeklyTargetHours,
  pendingTaskCount,
  subjectCount,
  isMobileOpen,
  onCloseMobile,
  onResetSampleData,
}: SidebarProps) {
  const weeklyHours = weeklyMinutes / 60;
  const targetPercent =
    weeklyTargetHours > 0 ? Math.min(100, Math.round((weeklyHours / weeklyTargetHours) * 100)) : 0;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-64">
      <div className="flex items-center justify-between px-6 h-16 border-b border-slate-200 shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelectView(NavView.Overview);
            onCloseMobile();
          }}
          className="text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded"
        >
          Cadence
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden min-w-[40px] min-h-[40px] -mr-2 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Primary navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          const countHint =
            item.id === NavView.Tasks && pendingTaskCount > 0
              ? pendingTaskCount
              : item.id === NavView.Subjects && subjectCount > 0
                ? subjectCount
                : null;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectView(item.id);
                onCloseMobile();
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 min-h-[42px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-indigo-600' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {countHint !== null && (
                <span
                  className={`text-xs font-mono tabular-nums shrink-0 ${
                    isActive ? 'text-indigo-600 font-semibold' : 'text-slate-400'
                  }`}
                >
                  {countHint}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 space-y-4">
        <div>
          <div className="flex items-baseline justify-between text-xs mb-2">
            <span className="font-medium text-slate-700">Weekly study goal</span>
            <span className="font-mono tabular-nums text-slate-600">
              {formatHoursDecimal(weeklyMinutes)} / {weeklyTargetHours}h
            </span>
          </div>
          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all duration-300"
              style={{ width: `${targetPercent}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {weeklyTargetHours > 0
              ? `${targetPercent}% of weekly target logged`
              : 'Set weekly targets in Subjects'}
          </p>
        </div>

        <button
          type="button"
          onClick={onResetSampleData}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 min-h-[38px] text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
          Restore Sample Data
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{sidebarContent}</aside>
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
