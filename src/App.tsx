import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { MemberId, NavTab, Task, TaskStatus, TeamMember, WeekId } from './types';
import { COURSE_META, INITIAL_TASKS, WEEKS } from './data/projectData';
import { Navbar } from './components/Navbar';
import { OverviewPage } from './components/OverviewPage';
import { WeeklyWorkspace } from './components/WeeklyWorkspace';
import { SpinWheelModal } from './components/SpinWheelModal';
import { TaskDetailModal } from './components/TaskDetailModal';

const STORAGE_KEY = 'atds_ibu_2026_tracker_tasks_v1';

function loadInitialTasks(): Task[] {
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

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [tasks, setTasks] = useState<Task[]>(loadInitialTasks);
  const [spinMember, setSpinMember] = useState<TeamMember | null>(null);
  const [inspectedTask, setInspectedTask] = useState<Task | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [tasks]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAssignTask = (taskId: string, memberId: MemberId | null) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              assignee: memberId,
              status: memberId === null ? 'todo' : t.status,
            }
          : t
      )
    );
    const found = tasks.find((t) => t.id === taskId);
    if (found) {
      showToast(
        memberId
          ? `Assigned "${found.shortLabel}" to ${memberId}`
          : `Returned "${found.shortLabel}" to Log Task`
      );
    }
  };

  const handleStatusChange = (taskId: string, status: TaskStatus) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)));
  };

  const handleToggleTaskDone = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, status: t.status === 'done' ? 'todo' : 'done' }
          : t
      )
    );
  };

  const handleResetDemo = () => {
    setTasks(INITIAL_TASKS);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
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
              Instructor: {COURSE_META.instructor} · Methodology: {COURSE_META.methodology} ·
              All workspace changes are saved automatically in your browser.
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
