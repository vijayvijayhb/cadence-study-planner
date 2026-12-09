import { StudySession, StudyTask, Subject, TaskPriority } from '../types/study';
import { addDaysISO, getTodayISO } from './dates';

const STORAGE_KEYS = {
  SUBJECTS: 'cadence_subjects_v1',
  TASKS: 'cadence_tasks_v1',
  SESSIONS: 'cadence_sessions_v1',
  SEEDED: 'cadence_seeded_v1',
} as const;

export interface StudyStoreData {
  subjects: Subject[];
  tasks: StudyTask[];
  sessions: StudySession[];
}

export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function buildSeedData(): StudyStoreData {
  const today = getTodayISO();
  const nowISO = new Date().toISOString();

  const subjects: Subject[] = [
    {
      id: 'sub_cs301',
      name: 'Algorithms & Data Structures',
      code: 'CS 301',
      color: '#4F46E5',
      targetWeeklyHours: 8,
      createdAt: nowISO,
    },
    {
      id: 'sub_math240',
      name: 'Linear Algebra',
      code: 'MATH 240',
      color: '#0284C7',
      targetWeeklyHours: 6,
      createdAt: nowISO,
    },
    {
      id: 'sub_chem210',
      name: 'Organic Chemistry',
      code: 'CHEM 210',
      color: '#059669',
      targetWeeklyHours: 5,
      createdAt: nowISO,
    },
    {
      id: 'sub_hist115',
      name: 'Modern World History',
      code: 'HIST 115',
      color: '#D97706',
      targetWeeklyHours: 4,
      createdAt: nowISO,
    },
  ];

  const tasks: StudyTask[] = [
    {
      id: 'task_1',
      subjectId: 'sub_cs301',
      title: 'Implement Dijkstra & A* shortest-path lab',
      notes: 'Complete priority queue benchmark tests and write complexity summary.',
      dueDate: addDaysISO(today, 1),
      priority: TaskPriority.High,
      completed: false,
      createdAt: nowISO,
    },
    {
      id: 'task_2',
      subjectId: 'sub_math240',
      title: 'Problem Set 6: Eigenvalues & Diagonalization',
      notes: 'Focus on exercises 4.2 through 4.5, verify orthonormal bases.',
      dueDate: addDaysISO(today, 2),
      priority: TaskPriority.High,
      completed: false,
      createdAt: nowISO,
    },
    {
      id: 'task_3',
      subjectId: 'sub_chem210',
      title: 'Review stereochemistry & SN1/SN2 mechanisms',
      notes: 'Draw reaction energy diagrams for Wednesday quiz.',
      dueDate: today,
      priority: TaskPriority.Medium,
      completed: false,
      createdAt: nowISO,
    },
    {
      id: 'task_4',
      subjectId: 'sub_hist115',
      title: 'Draft primary source analysis outline',
      notes: '1920s Weimar economic treaties — 3 archival excerpts annotated.',
      dueDate: addDaysISO(today, 5),
      priority: TaskPriority.Low,
      completed: false,
      createdAt: nowISO,
    },
    {
      id: 'task_5',
      subjectId: 'sub_cs301',
      title: 'Dynamic programming practice set (knapsack & LCS)',
      notes: 'Solve 4 memoization problems with bottom-up tabulation.',
      dueDate: addDaysISO(today, -1),
      priority: TaskPriority.Medium,
      completed: true,
      completedAt: nowISO,
      createdAt: nowISO,
    },
    {
      id: 'task_6',
      subjectId: 'sub_math240',
      title: 'Read Chapter 5: Orthogonality & Least Squares',
      notes: 'Summarize Gram-Schmidt projection steps.',
      dueDate: addDaysISO(today, -2),
      priority: TaskPriority.Low,
      completed: true,
      completedAt: nowISO,
      createdAt: nowISO,
    },
  ];

  const sessions: StudySession[] = [
    {
      id: 'sess_1',
      subjectId: 'sub_cs301',
      durationMinutes: 90,
      date: today,
      notes: 'Built binary heap implementation and tested edge cases on sparse graphs.',
      createdAt: nowISO,
    },
    {
      id: 'sess_2',
      subjectId: 'sub_math240',
      durationMinutes: 60,
      date: today,
      notes: 'Worked through characteristic polynomial proofs for 3x3 matrices.',
      createdAt: nowISO,
    },
    {
      id: 'sess_3',
      subjectId: 'sub_chem210',
      durationMinutes: 75,
      date: addDaysISO(today, -1),
      notes: 'Flashcard drill on nucleophile strength and polar aprotic solvents.',
      createdAt: nowISO,
    },
    {
      id: 'sess_4',
      subjectId: 'sub_cs301',
      durationMinutes: 110,
      date: addDaysISO(today, -2),
      notes: 'Dynamic programming lecture review and recursive tree tracing.',
      createdAt: nowISO,
    },
    {
      id: 'sess_5',
      subjectId: 'sub_hist115',
      durationMinutes: 45,
      date: addDaysISO(today, -2),
      notes: 'Read assigned chapters and tagged key quotes for seminar essay.',
      createdAt: nowISO,
    },
    {
      id: 'sess_6',
      subjectId: 'sub_math240',
      durationMinutes: 80,
      date: addDaysISO(today, -4),
      notes: 'Completed Gram-Schmidt orthogonalization drill problems.',
      createdAt: nowISO,
    },
  ];

  return { subjects, tasks, sessions };
}

function safeParseJSON<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as unknown as T) : fallback;
  } catch {
    return fallback;
  }
}

export function loadStudyData(): StudyStoreData {
  try {
    const alreadySeeded = localStorage.getItem(STORAGE_KEYS.SEEDED);
    if (!alreadySeeded) {
      const seed = buildSeedData();
      saveSubjects(seed.subjects);
      saveTasks(seed.tasks);
      saveSessions(seed.sessions);
      localStorage.setItem(STORAGE_KEYS.SEEDED, 'true');
      return seed;
    }

    const subjects = safeParseJSON<Subject[]>(localStorage.getItem(STORAGE_KEYS.SUBJECTS), []);
    const tasks = safeParseJSON<StudyTask[]>(localStorage.getItem(STORAGE_KEYS.TASKS), []);
    const sessions = safeParseJSON<StudySession[]>(localStorage.getItem(STORAGE_KEYS.SESSIONS), []);
    return { subjects, tasks, sessions };
  } catch {
    return buildSeedData();
  }
}

export function saveSubjects(subjects: Subject[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
  } catch {
    // Storage quota or unavailable; fail gracefully without crashing UI
  }
}

export function saveTasks(tasks: StudyTask[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  } catch {
    // Storage quota or unavailable
  }
}

export function saveSessions(sessions: StudySession[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
  } catch {
    // Storage quota or unavailable
  }
}

export function resetToSampleData(): StudyStoreData {
  const seed = buildSeedData();
  saveSubjects(seed.subjects);
  saveTasks(seed.tasks);
  saveSessions(seed.sessions);
  try {
    localStorage.setItem(STORAGE_KEYS.SEEDED, 'true');
  } catch {
    // Ignore
  }
  return seed;
}
