import { useMemo, useState } from 'react';
import { Check, CheckSquare, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { StudyTask, Subject, TaskPriority } from '../types/study';
import { formatDateShort, getDeadlineMeta } from '../utils/dates';

interface TasksViewProps {
  tasks: StudyTask[];
  subjects: Subject[];
  onAddTask: () => void;
  onEditTask: (task: StudyTask) => void;
  onDeleteTask: (task: StudyTask) => void;
  onToggleTask: (taskId: string) => void;
}

type StatusFilter = 'all' | 'pending' | 'completed';
type PriorityFilter = 'all' | TaskPriority;
type SortOption = 'dueDate' | 'priority' | 'newest';

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  [TaskPriority.High]: 3,
  [TaskPriority.Medium]: 2,
  [TaskPriority.Low]: 1,
};

const PRIORITY_META: Record<TaskPriority, { label: string; className: string }> = {
  [TaskPriority.High]: { label: 'High', className: 'text-red-600 font-medium' },
  [TaskPriority.Medium]: { label: 'Medium', className: 'text-amber-600 font-medium' },
  [TaskPriority.Low]: { label: 'Low', className: 'text-slate-500 font-medium' },
};

export function TasksView({
  tasks,
  subjects,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onToggleTask,
}: TasksViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('dueDate');

  const subjectMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'all' ||
    subjectFilter !== 'all' ||
    priorityFilter !== 'all';

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return tasks
      .filter((task) => {
        if (statusFilter === 'pending' && task.completed) return false;
        if (statusFilter === 'completed' && !task.completed) return false;
        if (subjectFilter !== 'all' && task.subjectId !== subjectFilter) return false;
        if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
        if (query) {
          const subjectName = subjectMap.get(task.subjectId)?.name.toLowerCase() ?? '';
          const matchesTitle = task.title.toLowerCase().includes(query);
          const matchesNotes = task.notes.toLowerCase().includes(query);
          const matchesSubject = subjectName.includes(query);
          if (!matchesTitle && !matchesNotes && !matchesSubject) return false;
        }
        return true;
      })
      .sort((a, b) => {
        // Keep pending tasks ahead of completed unless viewing only completed or sorting by newest
        if (statusFilter === 'all' && a.completed !== b.completed) {
          return a.completed ? 1 : -1;
        }
        if (sortBy === 'dueDate') {
          return a.dueDate.localeCompare(b.dueDate);
        }
        if (sortBy === 'priority') {
          const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
          return diff !== 0 ? diff : a.dueDate.localeCompare(b.dueDate);
        }
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [tasks, searchQuery, statusFilter, subjectFilter, priorityFilter, sortBy, subjectMap]);

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setSubjectFilter('all');
    setPriorityFilter('all');
  };

  const pendingCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;

  if (tasks.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl px-6 py-16 text-center">
        <div className="mx-auto w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
          <CheckSquare className="w-6 h-6" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-slate-900">No study tasks yet</h2>
        <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
          Create tasks with due dates and priority levels to keep upcoming exams, assignments, and readings organized.
        </p>
        <button
          type="button"
          onClick={onAddTask}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create First Task
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter & Search Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Status segmented control */}
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start">
            {(
              [
                { id: 'all', label: `All (${tasks.length})` },
                { id: 'pending', label: `Pending (${pendingCount})` },
                { id: 'completed', label: `Completed (${completedCount})` },
              ] as const
            ).map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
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

          {/* Search + Dropdown Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:flex-initial sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks..."
                aria-label="Search tasks"
                className="w-full pl-9 pr-8 py-2 min-h-[38px] text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <select
              aria-label="Filter by subject"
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

            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as PriorityFilter)}
              className="px-3 py-2 min-h-[38px] text-sm text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
            >
              <option value="all">All Priorities</option>
              <option value={TaskPriority.High}>High Priority</option>
              <option value={TaskPriority.Medium}>Medium Priority</option>
              <option value={TaskPriority.Low}>Low Priority</option>
            </select>

            <select
              aria-label="Sort tasks"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3 py-2 min-h-[38px] text-sm text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
            >
              <option value="dueDate">Sort: Due Date</option>
              <option value="priority">Sort: Priority</option>
              <option value="newest">Sort: Recently Added</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="px-3 py-2 min-h-[38px] text-xs font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Task List */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredTasks.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-900">No matching tasks</p>
            <p className="mt-1 text-sm text-slate-500">
              Try adjusting your subject, status, priority, or search filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 px-4 py-2 min-h-[38px] text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/60 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-5 pr-2 w-12">Done</th>
                  <th className="py-3 px-3">Task</th>
                  <th className="py-3 px-3 whitespace-nowrap">Subject</th>
                  <th className="py-3 px-3 whitespace-nowrap">Priority</th>
                  <th className="py-3 px-3 whitespace-nowrap">Due Date</th>
                  <th className="py-3 pl-3 pr-5 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredTasks.map((task) => {
                  const subject = subjectMap.get(task.subjectId);
                  const deadline = getDeadlineMeta(task.dueDate, task.completed);
                  const priorityMeta = PRIORITY_META[task.priority];

                  const deadlineColor = task.completed
                    ? 'text-slate-400'
                    : deadline.tone === 'overdue'
                      ? 'text-red-600 font-medium'
                      : deadline.tone === 'urgent'
                        ? 'text-amber-600 font-medium'
                        : 'text-slate-600';

                  return (
                    <tr
                      key={task.id}
                      className={`hover:bg-slate-50/70 transition-colors ${
                        task.completed ? 'bg-slate-50/30' : ''
                      }`}
                    >
                      <td className="py-3.5 pl-5 pr-2 align-top">
                        <button
                          type="button"
                          onClick={() => onToggleTask(task.id)}
                          aria-label={
                            task.completed
                              ? `Mark "${task.title}" as incomplete`
                              : `Mark "${task.title}" as complete`
                          }
                          className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                            task.completed
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'bg-white border-slate-300 hover:border-indigo-600'
                          }`}
                        >
                          {task.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                        </button>
                      </td>

                      <td className="py-3.5 px-3 align-top min-w-[240px]">
                        <p
                          className={`font-medium ${
                            task.completed ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        >
                          {task.title}
                        </p>
                        {task.notes && (
                          <p
                            className={`mt-0.5 text-xs line-clamp-2 ${
                              task.completed ? 'text-slate-400' : 'text-slate-500'
                            }`}
                          >
                            {task.notes}
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-3 align-top whitespace-nowrap">
                        {subject ? (
                          <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                            <span
                              className="w-2.5 h-2.5 rounded-sm shrink-0"
                              style={{ backgroundColor: subject.color }}
                              aria-hidden="true"
                            />
                            <span>{subject.code || subject.name}</span>
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">Unassigned</span>
                        )}
                      </td>

                      <td className="py-3.5 px-3 align-top whitespace-nowrap">
                        <span className={`text-xs ${task.completed ? 'text-slate-400' : priorityMeta.className}`}>
                          {priorityMeta.label}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 align-top whitespace-nowrap">
                        <div className={`text-xs font-mono tabular-nums ${deadlineColor}`}>
                          {formatDateShort(task.dueDate)}
                        </div>
                        {!task.completed && (
                          <div className={`text-[11px] mt-0.5 ${deadlineColor}`}>
                            {deadline.label}
                          </div>
                        )}
                      </td>

                      <td className="py-2.5 pl-3 pr-5 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEditTask(task)}
                            aria-label={`Edit "${task.title}"`}
                            className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteTask(task)}
                            aria-label={`Delete "${task.title}"`}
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
