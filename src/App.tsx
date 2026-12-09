import { useEffect, useMemo, useState } from 'react';
import { Menu, Plus } from 'lucide-react';
import { ConfirmDialog } from './components/ConfirmDialog';
import { OverviewView } from './components/OverviewView';
import { SessionFormModal } from './components/SessionFormModal';
import { SessionsView } from './components/SessionsView';
import { Sidebar } from './components/Sidebar';
import { SubjectFormModal } from './components/SubjectFormModal';
import { SubjectsView } from './components/SubjectsView';
import { TaskFormModal } from './components/TaskFormModal';
import { TasksView } from './components/TasksView';
import { NavView, StudySession, StudyTask, Subject, TaskPriority } from './types/study';
import { isDateInCurrentWeek } from './utils/dates';
import {
  createId,
  loadStudyData,
  resetToSampleData,
  saveSessions,
  saveSubjects,
  saveTasks,
} from './utils/storage';

type ConfirmState =
  | { kind: 'subject'; item: Subject }
  | { kind: 'task'; item: StudyTask }
  | { kind: 'session'; item: StudySession }
  | { kind: 'reset' }
  | null;

const VIEW_TITLES: Record<NavView, string> = {
  [NavView.Overview]: 'Overview',
  [NavView.Subjects]: 'Subjects',
  [NavView.Tasks]: 'Tasks & Deadlines',
  [NavView.Sessions]: 'Study Log',
};

export default function App() {
  const [initialData] = useState(() => loadStudyData());
  const [subjects, setSubjects] = useState<Subject[]>(initialData.subjects);
  const [tasks, setTasks] = useState<StudyTask[]>(initialData.tasks);
  const [sessions, setSessions] = useState<StudySession[]>(initialData.sessions);

  const [activeView, setActiveView] = useState<NavView>(NavView.Overview);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Modal states
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);
  const [defaultTaskSubjectId, setDefaultTaskSubjectId] = useState<string | undefined>(undefined);

  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<StudySession | null>(null);
  const [defaultSessionSubjectId, setDefaultSessionSubjectId] = useState<string | undefined>(undefined);

  const [confirmState, setConfirmState] = useState<ConfirmState>(null);

  // Sync changes to localStorage
  useEffect(() => {
    saveSubjects(subjects);
  }, [subjects]);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  const weeklyMinutes = useMemo(
    () =>
      sessions
        .filter((s) => isDateInCurrentWeek(s.date))
        .reduce((sum, s) => sum + s.durationMinutes, 0),
    [sessions],
  );

  const weeklyTargetHours = useMemo(
    () => subjects.reduce((sum, s) => sum + s.targetWeeklyHours, 0),
    [subjects],
  );

  const pendingTaskCount = useMemo(
    () => tasks.filter((t) => !t.completed).length,
    [tasks],
  );

  // Subject CRUD
  const openNewSubjectModal = () => {
    setEditingSubject(null);
    setSubjectModalOpen(true);
  };

  const openEditSubjectModal = (subject: Subject) => {
    setEditingSubject(subject);
    setSubjectModalOpen(true);
  };

  const handleSaveSubject = (data: {
    name: string;
    code: string;
    color: string;
    targetWeeklyHours: number;
  }) => {
    if (editingSubject) {
      setSubjects((prev) =>
        prev.map((s) => (s.id === editingSubject.id ? { ...s, ...data } : s)),
      );
    } else {
      const created: Subject = {
        id: createId('sub'),
        ...data,
        createdAt: new Date().toISOString(),
      };
      setSubjects((prev) => [...prev, created]);
    }
  };

  const handleDeleteSubject = (subjectId: string) => {
    setSubjects((prev) => prev.filter((s) => s.id !== subjectId));
    setTasks((prev) => prev.filter((t) => t.subjectId !== subjectId));
    setSessions((prev) => prev.filter((s) => s.subjectId !== subjectId));
  };

  // Task CRUD
  const openNewTaskModal = (subjectId?: string) => {
    setEditingTask(null);
    setDefaultTaskSubjectId(subjectId);
    setTaskModalOpen(true);
  };

  const openEditTaskModal = (task: StudyTask) => {
    setEditingTask(task);
    setDefaultTaskSubjectId(undefined);
    setTaskModalOpen(true);
  };

  const handleSaveTask = (data: {
    title: string;
    subjectId: string;
    dueDate: string;
    priority: TaskPriority;
    notes: string;
  }) => {
    if (editingTask) {
      setTasks((prev) =>
        prev.map((t) => (t.id === editingTask.id ? { ...t, ...data } : t)),
      );
    } else {
      const created: StudyTask = {
        id: createId('task'),
        ...data,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      setTasks((prev) => [created, ...prev]);
    }
  };

  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              completed: !t.completed,
              completedAt: !t.completed ? new Date().toISOString() : undefined,
            }
          : t,
      ),
    );
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  // Session CRUD
  const openNewSessionModal = (subjectId?: string) => {
    setEditingSession(null);
    setDefaultSessionSubjectId(subjectId);
    setSessionModalOpen(true);
  };

  const openEditSessionModal = (session: StudySession) => {
    setEditingSession(session);
    setDefaultSessionSubjectId(undefined);
    setSessionModalOpen(true);
  };

  const handleSaveSession = (data: {
    subjectId: string;
    durationMinutes: number;
    date: string;
    notes: string;
  }) => {
    if (editingSession) {
      setSessions((prev) =>
        prev.map((s) => (s.id === editingSession.id ? { ...s, ...data } : s)),
      );
    } else {
      const created: StudySession = {
        id: createId('sess'),
        ...data,
        createdAt: new Date().toISOString(),
      };
      setSessions((prev) => [created, ...prev]);
    }
  };

  const handleDeleteSession = (sessionId: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
  };

  // Confirmation dialog copy
  const getConfirmDetails = () => {
    if (!confirmState) return null;
    if (confirmState.kind === 'subject') {
      const linkedTasks = tasks.filter((t) => t.subjectId === confirmState.item.id).length;
      const linkedSessions = sessions.filter((s) => s.subjectId === confirmState.item.id).length;
      const extras = [
        linkedTasks > 0 ? `${linkedTasks} task${linkedTasks > 1 ? 's' : ''}` : null,
        linkedSessions > 0 ? `${linkedSessions} session${linkedSessions > 1 ? 's' : ''}` : null,
      ]
        .filter(Boolean)
        .join(' and ');

      return {
        title: `Delete "${confirmState.item.name}"?`,
        message: extras
          ? `This will permanently remove "${confirmState.item.name}" along with its ${extras}.`
          : `This will permanently remove "${confirmState.item.name}" from your subjects.`,
        confirmLabel: 'Delete Subject',
        onConfirm: () => handleDeleteSubject(confirmState.item.id),
      };
    }
    if (confirmState.kind === 'task') {
      return {
        title: 'Delete study task?',
        message: `Are you sure you want to delete "${confirmState.item.title}"? This action cannot be undone.`,
        confirmLabel: 'Delete Task',
        onConfirm: () => handleDeleteTask(confirmState.item.id),
      };
    }
    if (confirmState.kind === 'session') {
      return {
        title: 'Delete study session?',
        message: `Are you sure you want to remove the ${confirmState.item.durationMinutes}-minute session logged on ${confirmState.item.date}?`,
        confirmLabel: 'Delete Session',
        onConfirm: () => handleDeleteSession(confirmState.item.id),
      };
    }
    return {
      title: 'Restore sample study data?',
      message:
        'This will replace your current subjects, tasks, and logged sessions with the starter dataset.',
      confirmLabel: 'Restore Sample Data',
      onConfirm: () => {
        const restored = resetToSampleData();
        setSubjects(restored.subjects);
        setTasks(restored.tasks);
        setSessions(restored.sessions);
      },
    };
  };

  const confirmDetails = getConfirmDetails();

  const renderPrimaryHeaderAction = () => {
    if (activeView === NavView.Subjects) {
      return (
        <button
          type="button"
          onClick={openNewSubjectModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
        >
          <Plus className="w-4 h-4" />
          Add Subject
        </button>
      );
    }
    if (activeView === NavView.Sessions) {
      return (
        <button
          type="button"
          onClick={() => openNewSessionModal()}
          className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
        >
          <Plus className="w-4 h-4" />
          Log Session
        </button>
      );
    }
    if (activeView === NavView.Tasks) {
      return (
        <button
          type="button"
          onClick={() => openNewTaskModal()}
          className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
        >
          <Plus className="w-4 h-4" />
          New Task
        </button>
      );
    }
    return (
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => openNewSessionModal()}
          className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        >
          <Plus className="w-4 h-4 text-slate-500" />
          Log Session
        </button>
        <button
          type="button"
          onClick={() => openNewTaskModal()}
          className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
        >
          <Plus className="w-4 h-4" />
          New Task
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        weeklyMinutes={weeklyMinutes}
        weeklyTargetHours={weeklyTargetHours}
        pendingTaskCount={pendingTaskCount}
        subjectCount={subjects.length}
        isMobileOpen={isMobileNavOpen}
        onCloseMobile={() => setIsMobileNavOpen(false)}
        onResetSampleData={() => setConfirmState({ kind: 'reset' })}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden min-w-[40px] min-h-[40px] -ml-2 flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400">Study Planner</span>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                /
              </span>
              <h1 className="text-base sm:text-lg font-semibold text-slate-900 truncate">
                {VIEW_TITLES[activeView]}
              </h1>
            </div>
          </div>

          {renderPrimaryHeaderAction()}
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          {activeView === NavView.Overview && (
            <OverviewView
              subjects={subjects}
              tasks={tasks}
              sessions={sessions}
              onNavigate={setActiveView}
              onToggleTask={handleToggleTask}
              onEditTask={openEditTaskModal}
              onOpenNewTask={() => openNewTaskModal()}
              onOpenNewSession={() => openNewSessionModal()}
              onOpenNewSubject={openNewSubjectModal}
            />
          )}

          {activeView === NavView.Subjects && (
            <SubjectsView
              subjects={subjects}
              tasks={tasks}
              sessions={sessions}
              onAddSubject={openNewSubjectModal}
              onEditSubject={openEditSubjectModal}
              onDeleteSubject={(subject) => setConfirmState({ kind: 'subject', item: subject })}
              onQuickAddTask={(subjectId) => openNewTaskModal(subjectId)}
              onQuickLogSession={(subjectId) => openNewSessionModal(subjectId)}
            />
          )}

          {activeView === NavView.Tasks && (
            <TasksView
              tasks={tasks}
              subjects={subjects}
              onAddTask={() => openNewTaskModal()}
              onEditTask={openEditTaskModal}
              onDeleteTask={(task) => setConfirmState({ kind: 'task', item: task })}
              onToggleTask={handleToggleTask}
            />
          )}

          {activeView === NavView.Sessions && (
            <SessionsView
              sessions={sessions}
              subjects={subjects}
              onAddSession={() => openNewSessionModal()}
              onEditSession={openEditSessionModal}
              onDeleteSession={(session) => setConfirmState({ kind: 'session', item: session })}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <SubjectFormModal
        isOpen={subjectModalOpen}
        onClose={() => setSubjectModalOpen(false)}
        editingSubject={editingSubject}
        onSave={handleSaveSubject}
      />

      <TaskFormModal
        isOpen={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        editingTask={editingTask}
        subjects={subjects}
        defaultSubjectId={defaultTaskSubjectId}
        onSave={handleSaveTask}
        onRequestAddSubject={openNewSubjectModal}
      />

      <SessionFormModal
        isOpen={sessionModalOpen}
        onClose={() => setSessionModalOpen(false)}
        editingSession={editingSession}
        subjects={subjects}
        defaultSubjectId={defaultSessionSubjectId}
        onSave={handleSaveSession}
        onRequestAddSubject={openNewSubjectModal}
      />

      {confirmDetails && (
        <ConfirmDialog
          isOpen={Boolean(confirmState)}
          onClose={() => setConfirmState(null)}
          onConfirm={confirmDetails.onConfirm}
          title={confirmDetails.title}
          message={confirmDetails.message}
          confirmLabel={confirmDetails.confirmLabel}
        />
      )}
    </div>
  );
}
