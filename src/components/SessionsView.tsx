import { useMemo, useState } from 'react';
import { CalendarClock, Pencil, Plus, Trash2 } from 'lucide-react';
import { StudySession, Subject } from '../types/study';
import {
  formatDateShort,
  formatDurationMinutes,
  formatHoursDecimal,
  isDateInCurrentMonth,
  isDateInCurrentWeek,
} from '../utils/dates';

interface SessionsViewProps {
  sessions: StudySession[];
  subjects: Subject[];
  onAddSession: () => void;
  onEditSession: (session: StudySession) => void;
  onDeleteSession: (session: StudySession) => void;
}

type PeriodFilter = 'all' | 'week' | 'month';

export function SessionsView({
  sessions,
  subjects,
  onAddSession,
  onEditSession,
  onDeleteSession,
}: SessionsViewProps) {
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');

  const subjectMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);

  const filteredSessions = useMemo(() => {
    return sessions
      .filter((session) => {
        if (periodFilter === 'week' && !isDateInCurrentWeek(session.date)) return false;
        if (periodFilter === 'month' && !isDateInCurrentMonth(session.date)) return false;
        if (subjectFilter !== 'all' && session.subjectId !== subjectFilter) return false;
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [sessions, periodFilter, subjectFilter]);

  const totalMinutes = filteredSessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const avgMinutes =
    filteredSessions.length > 0 ? Math.round(totalMinutes / filteredSessions.length) : 0;

  const subjectBreakdown = useMemo(() => {
    const totals = new Map<string, number>();
    for (const s of filteredSessions) {
      totals.set(s.subjectId, (totals.get(s.subjectId) ?? 0) + s.durationMinutes);
    }
    return Array.from(totals.entries())
      .map(([subjectId, minutes]) => ({
        subject: subjectMap.get(subjectId),
        subjectId,
        minutes,
      }))
      .sort((a, b) => b.minutes - a.minutes);
  }, [filteredSessions, subjectMap]);

  if (sessions.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl px-6 py-16 text-center">
        <div className="mx-auto w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
          <CalendarClock className="w-6 h-6" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-slate-900">No study sessions logged</h2>
        <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
          Log your study sessions with subject, duration in minutes, date, and topic notes to track hours toward your weekly targets.
        </p>
        <button
          type="button"
          onClick={onAddSession}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Log First Session
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary & Filters Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <span className="text-xs text-slate-500 block">Sessions</span>
            <span className="text-lg font-semibold font-mono tabular-nums text-slate-900">
              {filteredSessions.length}
            </span>
          </div>
          <div className="h-8 w-px bg-slate-200 hidden sm:block" aria-hidden="true" />
          <div>
            <span className="text-xs text-slate-500 block">Total Time</span>
            <span className="text-lg font-semibold font-mono tabular-nums text-slate-900">
              {formatDurationMinutes(totalMinutes)}
              <span className="text-xs font-normal text-slate-400 ml-1.5">
                ({formatHoursDecimal(totalMinutes)} hrs)
              </span>
            </span>
          </div>
          <div className="h-8 w-px bg-slate-200 hidden sm:block" aria-hidden="true" />
          <div>
            <span className="text-xs text-slate-500 block">Average Session</span>
            <span className="text-lg font-semibold font-mono tabular-nums text-slate-900">
              {avgMinutes > 0 ? formatDurationMinutes(avgMinutes) : '—'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: 'all', label: 'All Time' },
                { id: 'week', label: 'This Week' },
                { id: 'month', label: 'This Month' },
              ] as const
            ).map((tab) => {
              const active = periodFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPeriodFilter(tab.id)}
                  className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <select
            aria-label="Filter sessions by subject"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="px-3 py-2 min-h-[38px] text-sm text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
          >
            <option value="all">All Subjects</option>
            {subjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.code ? `${sub.code} — ${sub.name}` : sub.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Subject Breakdown Bar (when multiple subjects have time in range) */}
      {subjectBreakdown.length > 0 && totalMinutes > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-900">Time Distribution</h2>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {formatDurationMinutes(totalMinutes)} total
            </span>
          </div>
          <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden flex">
            {subjectBreakdown.map((item) => {
              const widthPct = (item.minutes / totalMinutes) * 100;
              return (
                <div
                  key={item.subjectId}
                  style={{
                    width: `${widthPct}%`,
                    backgroundColor: item.subject?.color ?? '#64748B',
                  }}
                  title={`${item.subject?.name ?? 'Unknown'}: ${formatDurationMinutes(item.minutes)}`}
                />
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
            {subjectBreakdown.map((item) => (
              <div key={item.subjectId} className="inline-flex items-center gap-2 text-slate-600">
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: item.subject?.color ?? '#64748B' }}
                  aria-hidden="true"
                />
                <span className="font-medium text-slate-800">
                  {item.subject?.name ?? 'Unknown'}
                </span>
                <span className="font-mono tabular-nums text-slate-500">
                  {formatDurationMinutes(item.minutes)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sessions Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredSessions.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-900">No sessions match this filter</p>
            <p className="mt-1 text-sm text-slate-500">
              Switch the date range or subject filter to see logged sessions.
            </p>
            <button
              type="button"
              onClick={() => {
                setPeriodFilter('all');
                setSubjectFilter('all');
              }}
              className="mt-4 px-4 py-2 min-h-[38px] text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
            >
              Show All Sessions
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/60 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-5 pr-3 whitespace-nowrap">Date</th>
                  <th className="py-3 px-3 whitespace-nowrap">Subject</th>
                  <th className="py-3 px-3 whitespace-nowrap">Duration</th>
                  <th className="py-3 px-3">Notes</th>
                  <th className="py-3 pl-3 pr-5 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredSessions.map((session) => {
                  const subject = subjectMap.get(session.subjectId);
                  return (
                    <tr key={session.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 pl-5 pr-3 align-top whitespace-nowrap font-mono tabular-nums text-xs text-slate-600">
                        {formatDateShort(session.date)}
                      </td>

                      <td className="py-3.5 px-3 align-top whitespace-nowrap">
                        {subject ? (
                          <span className="inline-flex items-center gap-2 text-sm font-medium text-slate-800">
                            <span
                              className="w-2.5 h-2.5 rounded-sm shrink-0"
                              style={{ backgroundColor: subject.color }}
                              aria-hidden="true"
                            />
                            <span>{subject.code ? `${subject.code} · ${subject.name}` : subject.name}</span>
                          </span>
                        ) : (
                          <span className="text-slate-400">Unknown Subject</span>
                        )}
                      </td>

                      <td className="py-3.5 px-3 align-top whitespace-nowrap">
                        <span className="font-mono tabular-nums font-medium text-slate-900">
                          {formatDurationMinutes(session.durationMinutes)}
                        </span>
                        <span className="ml-1.5 text-xs text-slate-400 font-mono tabular-nums">
                          ({session.durationMinutes}m)
                        </span>
                      </td>

                      <td className="py-3.5 px-3 align-top text-slate-600 min-w-[220px]">
                        {session.notes ? (
                          <p className="text-sm text-slate-600 leading-relaxed">{session.notes}</p>
                        ) : (
                          <span className="text-xs text-slate-400">No notes</span>
                        )}
                      </td>

                      <td className="py-2.5 pl-3 pr-5 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEditSession(session)}
                            aria-label={`Edit session on ${session.date}`}
                            className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteSession(session)}
                            aria-label={`Delete session on ${session.date}`}
                            className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
