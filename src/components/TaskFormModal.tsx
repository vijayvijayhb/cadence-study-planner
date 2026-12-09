import React, { useEffect, useState } from 'react';
import { StudyTask, Subject, TaskPriority } from '../types/study';
import { getTodayISO } from '../utils/dates';
import { Modal } from './Modal';

interface TaskFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingTask: StudyTask | null;
  subjects: Subject[];
  defaultSubjectId?: string;
  onSave: (data: {
    title: string;
    subjectId: string;
    dueDate: string;
    priority: TaskPriority;
    notes: string;
  }) => void;
  onRequestAddSubject: () => void;
}

const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: TaskPriority.Low, label: 'Low' },
  { value: TaskPriority.Medium, label: 'Medium' },
  { value: TaskPriority.High, label: 'High' },
];

export function TaskFormModal({
  isOpen,
  onClose,
  editingTask,
  subjects,
  defaultSubjectId,
  onSave,
  onRequestAddSubject,
}: TaskFormModalProps) {
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [dueDate, setDueDate] = useState(getTodayISO());
  const [priority, setPriority] = useState<TaskPriority>(TaskPriority.Medium);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setSubjectId(editingTask.subjectId);
      setDueDate(editingTask.dueDate);
      setPriority(editingTask.priority);
      setNotes(editingTask.notes);
    } else {
      setTitle('');
      setSubjectId(defaultSubjectId || subjects[0]?.id || '');
      setDueDate(getTodayISO());
      setPriority(TaskPriority.Medium);
      setNotes('');
    }
    setError('');
  }, [isOpen, editingTask, subjects, defaultSubjectId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Please enter a task title.');
      return;
    }
    if (!subjectId) {
      setError('Please select a subject.');
      return;
    }
    if (!dueDate) {
      setError('Please pick a due date.');
      return;
    }

    onSave({
      title: trimmedTitle,
      subjectId,
      dueDate,
      priority,
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingTask ? 'Edit Study Task' : 'New Study Task'}
      subtitle={
        editingTask
          ? 'Update task details, deadline, or priority level.'
          : 'Add an assignment, exam prep item, or reading deadline.'
      }
    >
      {subjects.length === 0 ? (
        <div className="py-4 text-center space-y-3">
          <p className="text-sm text-slate-600">
            Create at least one subject before adding a study task.
          </p>
          <button
            type="button"
            onClick={() => {
              onClose();
              onRequestAddSubject();
            }}
            className="px-4 py-2 min-h-[40px] text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Add First Subject
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="px-3.5 py-2.5 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="task-title" className="block text-sm font-medium text-slate-700 mb-1.5">
              Task Title <span className="text-red-500">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Complete Chapter 4 problem set"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="task-subject" className="block text-sm font-medium text-slate-700 mb-1.5">
                Subject <span className="text-red-500">*</span>
              </label>
              <select
                id="task-subject"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
              >
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.code ? `${sub.code} — ${sub.name}` : sub.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="task-due-date" className="block text-sm font-medium text-slate-700 mb-1.5">
                Due Date <span className="text-red-500">*</span>
              </label>
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
              />
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700 mb-1.5">Priority Level</span>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg">
              {PRIORITY_OPTIONS.map((option) => {
                const active = priority === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setPriority(option.value)}
                    className={`py-2 px-3 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="task-notes" className="block text-sm font-medium text-slate-700 mb-1.5">
              Notes
            </label>
            <textarea
              id="task-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional checklist items, chapters, or submission details..."
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 min-h-[40px] text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 min-h-[40px] text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
            >
              {editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
