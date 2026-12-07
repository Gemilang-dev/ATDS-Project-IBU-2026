import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { MemberId, NavTab, Task, TaskStatus, TeamMember, WeekId } from './types';
import { COURSE_META, INITIAL_TASKS, WEEKS } from './data/projectData';
import { Navbar } from './components/Navbar';
import { OverviewPage } from './components/OverviewPage';
import { WeeklyWorkspace } from './components/WeeklyWorkspace';
import { SpinWheelModal } from './components/SpinWheelModal';
import { TaskDetailModal } from './components/TaskDetailModal';

const STORAGE_KEY = 'atds_ibu_2026_tracker_tasks_v2_bakery';

interface ServerTaskState {
  taskId: string;
  assignee: MemberId | null;
  status: TaskStatus;
}

function loadLocalTasks(): Task[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_TASKS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as Task[];
    }
    return INITIAL_TASKS;
  } catch {
    return INITIAL_TASKS;
  }
}

function mergeServerStates(states: ServerTaskState[]): Task[] {
  const byId = new Map(states.map((s) => [s.taskId, s]));
  return INITIAL_TASKS.map((baseTask) => {
    const remote = byId.get(baseTask.id);
    if (remote) {
      return {
        ...baseTask,
        assignee: remote.assignee,
        status: remote.status,
      };
    }
    return {
      ...baseTask,
      assignee: null,
      status: 'todo',
    };
  });
}

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [tasks, setTasks] = useState<Task[]>(loadLocalTasks);
  const [syncStatus, setSyncStatus] = useState<'connecting' | 'live' | 'local'>('connecting');
  const [spinMember, setSpinMember] = useState<TeamMember | null>(null);
  const [inspectedTask, setInspectedTask] = useState<Task | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  }, []);

  // Keep localStorage mirrored as instant cache / fallback
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [tasks]);

  // Initial fetch from same-origin Express + PostgreSQL API + real-time SSE listener
  useEffect(() => {
    let cancelled = false;
    let eventSource: EventSource | null = null;

    const connectSync = async () => {
      try {
        const res = await fetch('/api/tasks', { cache: 'no-store' });
        if (!res.ok) throw new Error('API unavailable');
        const data = (await res.json()) as { states: ServerTaskState[] };
        if (cancelled) return;

        if (Array.isArray(data.states)) {
          setTasks(mergeServerStates(data.states));
        }
        setSyncStatus('live');

        // Subscribe to real-time SSE updates from teammates
        eventSource = new EventSource('/api/events');
        eventSource.onmessage = (event) => {
          try {
            const payload = JSON.parse(event.data);
            if (payload.type === 'task_updated' && payload.state) {
              const s = payload.state as ServerTaskState;
              setTasks((prev) =>
                prev.map((t) =>
                  t.id === s.taskId
                    ? { ...t, assignee: s.assignee, status: s.status }
                    : t
                )
              );
            } else if (payload.type === 'full_sync' && Array.isArray(payload.states)) {
              setTasks(mergeServerStates(payload.states));
            }
          } catch {
            // ignore malformed heartbeat/message
          }
        };
        eventSource.onerror = () => {
          // EventSource auto-reconnects; keep status informative
          if (!cancelled) {
            setSyncStatus('connecting');
          }
        };
        eventSource.onopen = () => {
          if (!cancelled) {
            setSyncStatus('live');
          }
        };
      } catch {
        if (!cancelled) {
          setSyncStatus('local');
        }
      }
    };

    connectSync();

    return () => {
      cancelled = true;
      eventSource?.close();
    };
  }, []);

  const persistTaskChange = useCallback(
    async (taskId: string, assignee: MemberId | null, status: TaskStatus) => {
      try {
        const res = await fetch(`/api/tasks/${encodeURIComponent(taskId)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ assignee, status }),
        });
        if (res.ok) {
          setSyncStatus('live');
        }
      } catch {
        // Fallback already saved in localStorage
      }
    },
    []
  );

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAssignTask = (taskId: string, memberId: MemberId | null) => {
    const found = tasks.find((t) => t.id === taskId);
    const nextStatus: TaskStatus = memberId === null ? 'todo' : found?.status ?? 'todo';

    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              assignee: memberId,
              status: nextStatus,
            }
          : t
      )
    );

    persistTaskChange(taskId, memberId, nextStatus);

    if (found) {
      showToast(
        memberId
          ? `Assigned "${found.shortLabel}" to ${memberId}`
          : `Returned "${found.shortLabel}" to Log Task`
      );
    }
  };

  const handleStatusChange = (taskId: string, status: TaskStatus) => {
    const found = tasks.find((t) => t.id === taskId);
    const assignee = found?.assignee ?? null;

    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)));
    persistTaskChange(taskId, assignee, status);
  };

  const handleToggleTaskDone = (taskId: string) => {
    const found = tasks.find((t) => t.id === taskId);
    const nextStatus: TaskStatus = found?.status === 'done' ? 'todo' : 'done';
    const assignee = found?.assignee ?? null;

    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t))
    );
    persistTaskChange(taskId, assignee, nextStatus);
  };

  const handleResetDemo = async () => {
    setTasks(INITIAL_TASKS);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    try {
      const res = await fetch('/api/tasks/reset', { method: 'POST' });
      if (res.ok) {
        const data = (await res.json()) as { states: ServerTaskState[] };
        if (Array.isArray(data.states)) {
          setTasks(mergeServerStates(data.states));
        }
      }
    } catch {
      // Local fallback already reset
    }
    showToast('Demo data restored to initial ATDS project state.');
  };

  const currentWeek = useMemo(() => {
    if (activeTab === 'overview') return WEEKS[0];
    return WEEKS.find((w) => w.id === activeTab) ?? WEEKS[0];
  }, [activeTab]);

  const currentWeekTasks = useMemo(
    () => tasks.filter((t) => t.weekId === currentWeek.id),
    [tasks, currentWeek.id]
  );

  const currentWeekPool = useMemo(
    () => currentWeekTasks.filter((t) => t.assignee === null),
    [currentWeekTasks]
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        tasks={tasks}
        onResetDemo={handleResetDemo}
        syncStatus={syncStatus}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' ? (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <OverviewPage
                tasks={tasks}
                onNavigateWeek={(weekId: WeekId) => handleSelectTab(weekId)}
                onToggleTaskDone={handleToggleTaskDone}
                onInspectTask={setInspectedTask}
              />
            </motion.div>
          ) : (
            <motion.div
              key={currentWeek.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <WeeklyWorkspace
                week={currentWeek}
                tasks={currentWeekTasks}
                onAssignTask={handleAssignTask}
                onStatusChange={handleStatusChange}
                onOpenSpinWheel={(member) => setSpinMember(member)}
                onInspectTask={setInspectedTask}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Editorial Footer */}
      <footer className="mt-14 border-t border-[#14191F] bg-[#EFEAE0]/70">
        <div className="mx-auto flex max-w-[1380px] flex-col items-start justify-between gap-4 px-4 py-6 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="font-display text-sm font-bold text-[#14191F]">
              {COURSE_META.courseTitle} — {COURSE_META.university}
            </p>
            <p className="text-xs text-[#5B636E]">
              Instructor: {COURSE_META.instructor} · Methodology: {COURSE_META.methodology} ·{' '}
              {syncStatus === 'live'
                ? 'Real-time team sync active (PostgreSQL).'
                : 'Changes saved automatically in your browser.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#14191F] bg-[#FFFDF9] px-3 py-1.5 text-xs font-semibold text-[#14191F] shadow-[2px_2px_0px_#14191F] hover:bg-[#F7F5F0]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
        </div>
      </footer>

      {/* Spin Wheel Modal */}
      <SpinWheelModal
        isOpen={spinMember !== null}
        member={spinMember}
        week={currentWeek}
        poolTasks={currentWeekPool}
        onClose={() => setSpinMember(null)}
        onConfirmAssign={(taskId, memberId) => handleAssignTask(taskId, memberId)}
      />

      {/* Task Detail Inspection Modal */}
      <TaskDetailModal
        task={inspectedTask}
        onClose={() => setInspectedTask(null)}
      />

      {/* Toast Feedback */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="font-mono-code fixed right-5 bottom-5 z-50 rounded-[8px] border-2 border-[#14191F] bg-[#14191F] px-4 py-2.5 text-xs font-semibold text-[#FFFDF9] shadow-[4px_4px_0px_#1B4DFF]"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
