import React, { useEffect, useState } from 'react';
import { StudySession, Subject } from '../types/study';
import { getTodayISO } from '../utils/dates';
import { Modal } from './Modal';

interface SessionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingSession: StudySession | null;
  subjects: Subject[];
  defaultSubjectId?: string;
  onSave: (data: {
    subjectId: string;
    durationMinutes: number;
    date: string;
    notes: string;
  }) => void;
  onRequestAddSubject: () => void;
}

const DURATION_PRESETS = [25, 45, 60, 90, 120];

export function SessionFormModal({
  isOpen,
  onClose,
  editingSession,
  subjects,
  defaultSubjectId,
  onSave,
  onRequestAddSubject,
}: SessionFormModalProps) {
  const [subjectId, setSubjectId] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('60');
  const [date, setDate] = useState(getTodayISO());
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingSession) {
      setSubjectId(editingSession.subjectId);
      setDurationMinutes(String(editingSession.durationMinutes));
      setDate(editingSession.date);
      setNotes(editingSession.notes);
    } else {
      setSubjectId(defaultSubjectId || subjects[0]?.id || '');
      setDurationMinutes('60');
      setDate(getTodayISO());
      setNotes('');
    }
    setError('');
  }, [isOpen, editingSession, subjects, defaultSubjectId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectId) {
      setError('Please select a subject.');
      return;
    }
    const parsedMinutes = Number(durationMinutes);
    if (!Number.isFinite(parsedMinutes) || parsedMinutes < 1 || parsedMinutes > 1440) {
      setError('Duration must be between 1 and 1440 minutes.');
      return;
    }
    if (!date) {
      setError('Please select a session date.');
      return;
    }

    onSave({
      subjectId,
      durationMinutes: Math.round(parsedMinutes),
      date,
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingSession ? 'Edit Study Session' : 'Log Study Session'}
      subtitle={
        editingSession
          ? 'Adjust duration, date, subject, or session notes.'
          : 'Record completed study time toward your weekly goals.'
      }
    >
      {subjects.length === 0 ? (
        <div className="py-4 text-center space-y-3">
          <p className="text-sm text-slate-600">
            Create at least one subject before logging a study session.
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="session-subject" className="block text-sm font-medium text-slate-700 mb-1.5">
                Subject <span className="text-red-500">*</span>
              </label>
              <select
                id="session-subject"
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
              <label htmlFor="session-date" className="block text-sm font-medium text-slate-700 mb-1.5">
                Date <span className="text-red-500">*</span>
              </label>
              <input
                id="session-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
              />
            </div>
          </div>

          <div>
            <label htmlFor="session-duration" className="block text-sm font-medium text-slate-700 mb-1.5">
              Duration (minutes) <span className="text-red-500">*</span>
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                id="session-duration"
                type="number"
                min="1"
                max="1440"
                step="5"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                className="w-28 px-3.5 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
              />
              <div className="flex flex-wrap items-center gap-1.5">
                {DURATION_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDurationMinutes(String(preset))}
                    className={`px-2.5 py-1.5 min-h-[34px] text-xs font-mono tabular-nums rounded-md border transition-colors ${
                      Number(durationMinutes) === preset
                        ? 'bg-indigo-50 border-indigo-300 text-indigo-700 font-semibold'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {preset}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="session-notes" className="block text-sm font-medium text-slate-700 mb-1.5">
              Session Notes
            </label>
            <textarea
              id="session-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Topics covered, exercises completed, or key takeaways..."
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
              {editingSession ? 'Save Changes' : 'Log Session'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
