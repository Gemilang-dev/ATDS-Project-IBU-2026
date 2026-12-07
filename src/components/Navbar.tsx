import React from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Compass, Layers } from 'lucide-react';
import { NavTab, Task, WeekId } from '../types';
import { WEEKS } from '../data/projectData';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  tasks: Task[];
  onResetDemo: () => void;
  syncStatus: 'connecting' | 'live' | 'local';
}

const NAV_ITEMS: { id: NavTab; label: string; shortLabel: string }[] = [
  { id: 'overview', label: 'Overview', shortLabel: 'Home' },
  { id: 'DEC9', label: '9 Dec', shortLabel: '9 Dec' },
  { id: 'W2', label: 'Week 2', shortLabel: 'W2' },
  { id: 'W3', label: 'Week 3', shortLabel: 'W3' },
  { id: 'W4', label: 'Week 4', shortLabel: 'W4' },
  { id: 'W5', label: 'Week 5', shortLabel: 'W5' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  tasks,
  onResetDemo,
  syncStatus,
}) => {
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter((t) => t.status === 'done').length;

  const getWeekUnassignedCount = (weekId: WeekId) =>
    tasks.filter((t) => t.weekId === weekId && t.assignee === null).length;

  return (
    <header className="sticky top-0 z-40 border-b border-[#14191F] bg-[#F7F5F0]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Left */}
        <button
          onClick={() => onSelectTab('overview')}
          className="group flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-[#14191F] bg-[#14191F] text-[#FFFDF9] shadow-[3px_3px_0px_#1B4DFF] transition-transform duration-150 group-hover:-translate-y-0.5">
            <Layers className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-bold tracking-tight text-[#14191F]">
                ATDS Studio
              </span>
              <span className="font-mono-code rounded-[3px] border border-[#14191F]/25 bg-[#EFEAE0] px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#14191F] uppercase">
                IBU 2026
              </span>
            </div>
            <p className="text-[11px] font-medium tracking-wide text-[#5B636E]">
              CRISP-DM Group Project Tracker
            </p>
          </div>
        </button>

        {/* Center Tabs */}
        <nav
          aria-label="Project Weeks Navigation"
          className="order-3 flex w-full items-center gap-1 overflow-x-auto rounded-[8px] border border-[#D9D2C5] bg-[#EFEAE0]/90 p-1 sm:order-2 sm:w-auto"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            const weekObj = WEEKS.find((w) => w.id === item.id);
            const unassignedCount =
              item.id !== 'overview' ? getWeekUnassignedCount(item.id) : 0;

            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`relative flex shrink-0 items-center gap-1.5 rounded-[6px] px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'text-[#FFFDF9]'
                    : 'text-[#4A525D] hover:bg-[#FFFDF9]/70 hover:text-[#14191F]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-[6px] bg-[#14191F]"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {item.id === 'overview' && <Compass className="h-3.5 w-3.5" />}
                  {weekObj && (
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: isActive ? '#FFFDF9' : weekObj.accentColor,
                      }}
                    />
                  )}
                  <span>{item.label}</span>
                  {item.id !== 'overview' && unassignedCount > 0 && (
                    <span
                      title={`${unassignedCount} unassigned tasks in Log Task`}
                      className={`font-mono-code ml-0.5 rounded-full px-1.5 py-0 text-[10px] font-semibold ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-[#FFFDF9] text-[#4A525D] ring-1 ring-[#D9D2C5]'
                      }`}
                    >
                      {unassignedCount}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="order-2 flex items-center gap-2.5 sm:order-3">
          <div
            title={
              syncStatus === 'live'
                ? 'Connected to shared PostgreSQL database — changes sync live across all team members'
                : syncStatus === 'connecting'
                ? 'Connecting to shared server...'
                : 'Running in browser-only localStorage mode'
            }
            className="hidden items-center gap-1.5 rounded-full border border-[#D9D2C5] bg-[#FFFDF9] px-2.5 py-1.5 lg:flex"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                syncStatus === 'live'
                  ? 'animate-pulse bg-[#1F6E4A]'
                  : syncStatus === 'connecting'
                  ? 'bg-[#B45309]'
                  : 'bg-[#767D86]'
              }`}
            />
            <span className="font-mono-code text-[11px] font-semibold text-[#14191F]">
              {syncStatus === 'live'
                ? 'Live Sync'
                : syncStatus === 'connecting'
                ? 'Syncing...'
                : 'Local Mode'}
            </span>
          </div>

          <div className="hidden items-center gap-2 rounded-full border border-[#D9D2C5] bg-[#FFFDF9] px-3 py-1.5 md:flex">
            <span className="h-2 w-2 rounded-full bg-[#1B4DFF]" />
            <span className="font-mono-code text-xs font-semibold text-[#14191F]">
              {doneTasks}/{totalTasks}
            </span>
            <span className="text-xs text-[#5B636E]">Completed</span>
          </div>

          <button
            onClick={onResetDemo}
            title="Reset all assignments and task statuses to initial demo data"
            className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#14191F] bg-[#FFFDF9] px-3 py-1.5 text-xs font-semibold text-[#14191F] shadow-[2px_2px_0px_#14191F] transition-all hover:-translate-y-0.5 hover:bg-[#EFEAE0] active:translate-y-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset Demo Data</span>
            <span className="sm:hidden">Reset</span>
          </button>
        </div>
      </div>
    </header>
  );
};
