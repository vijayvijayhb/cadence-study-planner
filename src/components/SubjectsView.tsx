import { BookOpen, Pencil, Plus, Trash2 } from 'lucide-react';
import { StudySession, StudyTask, Subject } from '../types/study';
import { formatHoursDecimal, isDateInCurrentWeek } from '../utils/dates';

interface SubjectsViewProps {
  subjects: Subject[];
  tasks: StudyTask[];
  sessions: StudySession[];
  onAddSubject: () => void;
  onEditSubject: (subject: Subject) => void;
  onDeleteSubject: (subject: Subject) => void;
  onQuickAddTask: (subjectId: string) => void;
  onQuickLogSession: (subjectId: string) => void;
}

export function SubjectsView({
  subjects,
  tasks,
  sessions,
  onAddSubject,
  onEditSubject,
  onDeleteSubject,
  onQuickAddTask,
  onQuickLogSession,
}: SubjectsViewProps) {
  if (subjects.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl px-6 py-16 text-center">
        <div className="mx-auto w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
          <BookOpen className="w-6 h-6" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-slate-900">No subjects yet</h2>
        <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
          Add your courses or study topics with color tags and weekly target hours to start tracking tasks and sessions.
        </p>
        <button
          type="button"
          onClick={onAddSubject}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add First Subject
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {subjects.map((subject) => {
          const subjectTasks = tasks.filter((t) => t.subjectId === subject.id);
          const pendingCount = subjectTasks.filter((t) => !t.completed).length;
          const completedCount = subjectTasks.filter((t) => t.completed).length;

          const subjectSessions = sessions.filter((s) => s.subjectId === subject.id);
          const totalMinutes = subjectSessions.reduce((sum, s) => sum + s.durationMinutes, 0);
          const weeklyMinutes = subjectSessions
            .filter((s) => isDateInCurrentWeek(s.date))
            .reduce((sum, s) => sum + s.durationMinutes, 0);

          const weeklyHours = weeklyMinutes / 60;
          const weeklyPct =
            subject.targetWeeklyHours > 0
              ? Math.min(100, Math.round((weeklyHours / subject.targetWeeklyHours) * 100))
              : 0;

          return (
            <article
              key={subject.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-sm shrink-0"
                        style={{ backgroundColor: subject.color }}
                        aria-hidden="true"
                      />
                      {subject.code ? (
                        <span className="text-xs font-mono font-medium text-slate-500">
                          {subject.code}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">Course</span>
                      )}
                    </div>
                    <h2 className="mt-1.5 text-base font-semibold text-slate-900 leading-snug">
                      {subject.name}
                    </h2>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 -mr-1.5 -mt-1">
                    <button
                      type="button"
                      onClick={() => onEditSubject(subject)}
                      aria-label={`Edit ${subject.name}`}
                      className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSubject(subject)}
                      aria-label={`Delete ${subject.name}`}
                      className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100">
                  <div className="flex items-baseline justify-between text-xs mb-1.5">
                    <span className="text-slate-500">Weekly target progress</span>
                    <span className="font-mono tabular-nums font-medium text-slate-800">
                      {formatHoursDecimal(weeklyMinutes)} / {subject.targetWeeklyHours}h ({weeklyPct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${weeklyPct}%`,
                        backgroundColor: subject.color,
                      }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 tabular-nums">
                  <span>{pendingCount} pending</span>
                  <span aria-hidden="true">·</span>
                  <span>{completedCount} completed</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatHoursDecimal(totalMinutes)}h total logged</span>
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onQuickAddTask(subject.id)}
                  className="flex-1 py-2 px-3 min-h-[38px] text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
                >
                  + Add Task
                </button>
                <button
                  type="button"
                  onClick={() => onQuickLogSession(subject.id)}
                  className="flex-1 py-2 px-3 min-h-[38px] text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100/80 border border-indigo-200/70 rounded-lg transition-colors whitespace-nowrap"
                >
                  + Log Session
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
