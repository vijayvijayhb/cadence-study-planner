import { ArrowRight, Check, Clock, Plus } from 'lucide-react';
import { NavView, StudySession, StudyTask, Subject, TaskPriority } from '../types/study';
import {
  formatDateCompact,
  formatDurationMinutes,
  formatHoursDecimal,
  getDeadlineMeta,
  isDateInCurrentWeek,
} from '../utils/dates';

interface OverviewViewProps {
  subjects: Subject[];
  tasks: StudyTask[];
  sessions: StudySession[];
  onNavigate: (view: NavView) => void;
  onToggleTask: (taskId: string) => void;
  onEditTask: (task: StudyTask) => void;
  onOpenNewTask: () => void;
  onOpenNewSession: () => void;
  onOpenNewSubject: () => void;
}

const PRIORITY_TEXT: Record<TaskPriority, { label: string; className: string }> = {
  [TaskPriority.High]: { label: 'High', className: 'text-red-600 font-medium' },
  [TaskPriority.Medium]: { label: 'Medium', className: 'text-amber-600 font-medium' },
  [TaskPriority.Low]: { label: 'Low', className: 'text-slate-500 font-medium' },
};

export function OverviewView({
  subjects,
  tasks,
  sessions,
  onNavigate,
  onToggleTask,
  onEditTask,
  onOpenNewTask,
  onOpenNewSession,
  onOpenNewSubject,
}: OverviewViewProps) {
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  const totalWeeklyTargetHours = subjects.reduce((sum, s) => sum + s.targetWeeklyHours, 0);
  const completedTasks = tasks.filter((t) => t.completed);
  const pendingTasks = tasks.filter((t) => !t.completed);

  const completionRatio =
    tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

  const upcomingDeadlines = pendingTasks
    .filter((t) => {
      const meta = getDeadlineMeta(t.dueDate, false);
      return meta.diffDays <= 7;
    })
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const overdueCount = pendingTasks.filter(
    (t) => getDeadlineMeta(t.dueDate, false).tone === 'overdue',
  ).length;

  const totalMinutesLogged = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const weeklyMinutesLogged = sessions
    .filter((s) => isDateInCurrentWeek(s.date))
    .reduce((sum, s) => sum + s.durationMinutes, 0);

  const prioritizedTasks = [...pendingTasks]
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 6);

  const recentSessions = [...sessions]
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 4);

  const weeklyMinutesBySubject = new Map<string, number>();
  for (const session of sessions) {
    if (isDateInCurrentWeek(session.date)) {
      weeklyMinutesBySubject.set(
        session.subjectId,
        (weeklyMinutesBySubject.get(session.subjectId) ?? 0) + session.durationMinutes,
      );
    }
  }

  return (
    <div className="space-y-6">
      {/* 4 Summary KPI Cards */}
      <section aria-label="Study summary" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-500">Total Subjects</span>
            <button
              type="button"
              onClick={() => onNavigate(NavView.Subjects)}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 whitespace-nowrap shrink-0"
            >
              Manage
            </button>
          </div>
          <div className="mt-3">
            <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums tracking-tight">
              {subjects.length}
            </p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              {totalWeeklyTargetHours} hrs/week combined target
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-500">Tasks Status</span>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {completionRatio}% done
            </span>
          </div>
          <div className="mt-3">
            <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums tracking-tight">
              {pendingTasks.length}
              <span className="text-base font-sans font-medium text-slate-400 ml-2">
                pending
              </span>
            </p>
            <div className="mt-2 flex items-center gap-3">
              <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                  style={{ width: `${completionRatio}%` }}
                />
              </div>
              <span className="text-xs text-slate-500 tabular-nums shrink-0">
                {completedTasks.length} completed
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-500">Upcoming Deadlines</span>
            <span className="text-xs text-slate-500">Next 7 days</span>
          </div>
          <div className="mt-3">
            <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums tracking-tight">
              {upcomingDeadlines.length}
            </p>
            <p
              className={`mt-1 text-xs tabular-nums ${
                overdueCount > 0 ? 'text-red-600 font-medium' : 'text-slate-500'
              }`}
            >
              {overdueCount > 0
                ? `${overdueCount} overdue task${overdueCount > 1 ? 's' : ''} need attention`
                : 'No overdue tasks'}
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-500">Total Study Hours</span>
            <button
              type="button"
              onClick={onOpenNewSession}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 whitespace-nowrap shrink-0"
            >
              + Log time
            </button>
          </div>
          <div className="mt-3">
            <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums tracking-tight">
              {formatHoursDecimal(totalMinutesLogged)}
              <span className="text-base font-sans font-medium text-slate-400 ml-1.5">hrs</span>
            </p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              {formatHoursDecimal(weeklyMinutesLogged)} hrs logged this week · {sessions.length}{' '}
              session{sessions.length === 1 ? '' : 's'}
            </p>
          </div>
        </div>
      </section>

      {/* Main 2-column workspace split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Upcoming Deadlines & Active Tasks */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Upcoming Deadlines</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Next pending tasks ordered by due date
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenNewTask}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Task
              </button>
              <button
                type="button"
                onClick={() => onNavigate(NavView.Tasks)}
                className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                All tasks
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {prioritizedTasks.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-medium text-slate-900">All caught up</p>
              <p className="mt-1 text-sm text-slate-500">
                No pending study tasks right now. Create a task to track your next deadline.
              </p>
              <button
                type="button"
                onClick={onOpenNewTask}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Create Task
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {prioritizedTasks.map((task) => {
                const subject = subjectMap.get(task.subjectId);
                const deadline = getDeadlineMeta(task.dueDate, task.completed);
                const priorityMeta = PRIORITY_TEXT[task.priority];

                const deadlineColor =
                  deadline.tone === 'overdue'
                    ? 'text-red-600 font-medium'
                    : deadline.tone === 'urgent'
                      ? 'text-amber-600 font-medium'
                      : 'text-slate-500';

                return (
                  <li
                    key={task.id}
                    className="flex items-start gap-3.5 px-6 py-4 hover:bg-slate-50/70 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      aria-label={`Mark "${task.title}" as completed`}
                      className="mt-0.5 w-5 h-5 rounded border border-slate-300 hover:border-indigo-600 flex items-center justify-center shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                    >
                      {task.completed && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onEditTask(task)}
                        className="text-left text-sm font-medium text-slate-900 hover:text-indigo-600 transition-colors line-clamp-1"
                      >
                        {task.title}
                      </button>

                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                        {subject ? (
                          <span className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
                            <span
                              className="w-2 h-2 rounded-sm shrink-0"
                              style={{ backgroundColor: subject.color }}
                              aria-hidden="true"
                            />
                            {subject.code ? `${subject.code} · ${subject.name}` : subject.name}
                          </span>
                        ) : (
                          <span>Unassigned</span>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className={priorityMeta.className}>{priorityMeta.label} priority</span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-mono tabular-nums ${deadlineColor}`}>
                          {deadline.label}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Right: Subject Weekly Targets & Recent Study Log */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Weekly Subject Pace</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Hours logged this week vs target
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(NavView.Subjects)}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              View all
            </button>
          </div>

          <div className="p-6">
            {subjects.length === 0 ? (
              <div className="py-6 text-center">
                <p className="text-sm text-slate-500">No subjects added yet.</p>
                <button
                  type="button"
                  onClick={onOpenNewSubject}
                  className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add First Subject
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {subjects.map((subject) => {
                  const mins = weeklyMinutesBySubject.get(subject.id) ?? 0;
                  const hrs = mins / 60;
                  const pct =
                    subject.targetWeeklyHours > 0
                      ? Math.min(100, Math.round((hrs / subject.targetWeeklyHours) * 100))
                      : 0;

                  return (
                    <div key={subject.id}>
                      <div className="flex items-center justify-between gap-3 text-sm mb-1.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-sm shrink-0"
                            style={{ backgroundColor: subject.color }}
                            aria-hidden="true"
                          />
                          <span className="font-medium text-slate-800 truncate">
                            {subject.name}
                          </span>
                        </div>
                        <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
                          {formatHoursDecimal(mins)} / {subject.targetWeeklyHours}h
                        </span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: subject.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 px-6 py-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">Recent Study Sessions</h3>
            <button
              type="button"
              onClick={() => onNavigate(NavView.Sessions)}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 whitespace-nowrap shrink-0"
            >
              Full log
            </button>
          </div>

          {recentSessions.length === 0 ? (
            <div className="px-6 pb-6 text-center">
              <p className="text-xs text-slate-500">No study sessions logged yet.</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 border-t border-slate-100">
              {recentSessions.map((session) => {
                const subject = subjectMap.get(session.subjectId);
                return (
                  <li key={session.id} className="px-6 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-sm shrink-0"
                          style={{ backgroundColor: subject?.color ?? '#64748B' }}
                          aria-hidden="true"
                        />
                        <span className="text-sm font-medium text-slate-800 truncate">
                          {subject?.name ?? 'Unknown Subject'}
                        </span>
                      </div>
                      {session.notes && (
                        <p className="text-xs text-slate-500 truncate mt-0.5 pl-4">
                          {session.notes}
                        </p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <div className="inline-flex items-center gap-1 text-xs font-mono font-medium tabular-nums text-slate-900">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {formatDurationMinutes(session.durationMinutes)}
                      </div>
                      <p className="text-[11px] font-mono tabular-nums text-slate-400">
                        {formatDateCompact(session.date)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
