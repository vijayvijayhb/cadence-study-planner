export enum TaskPriority {
  Low = 'low',
  Medium = 'medium',
  High = 'high',
}

export enum NavView {
  Overview = 'overview',
  Subjects = 'subjects',
  Tasks = 'tasks',
  Sessions = 'sessions',
}

export interface SubjectColorOption {
  id: string;
  name: string;
  hex: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  color: string;
  targetWeeklyHours: number;
  createdAt: string;
}

export interface StudyTask {
  id: string;
  subjectId: string;
  title: string;
  notes: string;
  dueDate: string;
  priority: TaskPriority;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
}

export interface StudySession {
  id: string;
  subjectId: string;
  durationMinutes: number;
  date: string;
  notes: string;
  createdAt: string;
}

export const SUBJECT_COLORS: SubjectColorOption[] = [
  { id: 'indigo', name: 'Indigo', hex: '#4F46E5' },
  { id: 'sky', name: 'Sky', hex: '#0284C7' },
  { id: 'emerald', name: 'Emerald', hex: '#059669' },
  { id: 'amber', name: 'Amber', hex: '#D97706' },
  { id: 'rose', name: 'Rose', hex: '#E11D48' },
  { id: 'violet', name: 'Violet', hex: '#7C3AED' },
  { id: 'teal', name: 'Teal', hex: '#0D9488' },
  { id: 'slate', name: 'Slate', hex: '#475569' },
];
