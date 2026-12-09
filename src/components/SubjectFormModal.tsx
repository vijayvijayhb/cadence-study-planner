import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { SUBJECT_COLORS, Subject } from '../types/study';
import { Modal } from './Modal';

interface SubjectFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingSubject: Subject | null;
  onSave: (data: { name: string; code: string; color: string; targetWeeklyHours: number }) => void;
}

const HOUR_PRESETS = [2, 4, 6, 8, 10, 12];

export function SubjectFormModal({
  isOpen,
  onClose,
  editingSubject,
  onSave,
}: SubjectFormModalProps) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [color, setColor] = useState(SUBJECT_COLORS[0].hex);
  const [targetHours, setTargetHours] = useState('5');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingSubject) {
      setName(editingSubject.name);
      setCode(editingSubject.code);
      setColor(editingSubject.color);
      setTargetHours(String(editingSubject.targetWeeklyHours));
    } else {
      setName('');
      setCode('');
      setColor(SUBJECT_COLORS[0].hex);
      setTargetHours('5');
    }
    setError('');
  }, [isOpen, editingSubject]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Please enter a subject name.');
      return;
    }
    const parsedHours = Number(targetHours);
    if (!Number.isFinite(parsedHours) || parsedHours < 0.5 || parsedHours > 80) {
      setError('Target weekly hours must be between 0.5 and 80.');
      return;
    }

    onSave({
      name: trimmedName,
      code: code.trim(),
      color,
      targetWeeklyHours: Math.round(parsedHours * 10) / 10,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingSubject ? 'Edit Subject' : 'Add Subject'}
      subtitle={
        editingSubject
          ? 'Update course details, color tag, or weekly study target.'
          : 'Create a course or study area with a weekly hour target.'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="px-3.5 py-2.5 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="subject-name" className="block text-sm font-medium text-slate-700 mb-1.5">
              Subject Name <span className="text-red-500">*</span>
            </label>
            <input
              id="subject-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Algorithms & Data Structures"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
              autoFocus
            />
          </div>

          <div>
            <label htmlFor="subject-code" className="block text-sm font-medium text-slate-700 mb-1.5">
              Course Code
            </label>
            <input
              id="subject-code"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. CS 301"
              className="w-full px-3.5 py-2.5 text-sm font-mono text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
            />
          </div>
        </div>

        <div>
          <span className="block text-sm font-medium text-slate-700 mb-2">Color Tag</span>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {SUBJECT_COLORS.map((option) => {
              const selected = color.toLowerCase() === option.hex.toLowerCase();
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setColor(option.hex)}
                  aria-label={`Select ${option.name} color`}
                  aria-pressed={selected}
                  title={option.name}
                  className={`h-10 rounded-lg flex items-center justify-center border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 ${
                    selected
                      ? 'border-slate-900 ring-2 ring-slate-900/20 scale-[1.03]'
                      : 'border-slate-200 hover:border-slate-400'
                  }`}
                  style={{ backgroundColor: option.hex }}
                >
                  {selected && <Check className="w-4 h-4 text-white stroke-[2.5]" />}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="subject-target-hours" className="block text-sm font-medium text-slate-700 mb-1.5">
            Target Weekly Hours <span className="text-red-500">*</span>
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <input
              id="subject-target-hours"
              type="number"
              min="0.5"
              max="80"
              step="0.5"
              value={targetHours}
              onChange={(e) => setTargetHours(e.target.value)}
              className="w-28 px-3.5 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
            />
            <div className="flex flex-wrap items-center gap-1.5">
              {HOUR_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTargetHours(String(preset))}
                  className={`px-2.5 py-1.5 min-h-[34px] text-xs font-mono tabular-nums rounded-md border transition-colors ${
                    Number(targetHours) === preset
                      ? 'bg-indigo-50 border-indigo-300 text-indigo-700 font-semibold'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {preset}h
                </button>
              ))}
            </div>
          </div>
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
            {editingSubject ? 'Save Changes' : 'Add Subject'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
