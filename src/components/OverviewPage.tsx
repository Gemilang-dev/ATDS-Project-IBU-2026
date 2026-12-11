import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  FileText,
  Target,
  User,
  BookOpen,
} from 'lucide-react';
import { Task, WeekId } from '../types';
import { COURSE_META, TEAM_MEMBERS, WEEKS } from '../data/projectData';

interface OverviewPageProps {
  tasks: Task[];
  onNavigateWeek: (weekId: WeekId) => void;
  onToggleTaskDone: (taskId: string) => void;
  onInspectTask: (task: Task) => void;
}

const PRIORITY_STYLES: Record<string, string> = {
  High: 'bg-[#FCEBE8] text-[#B42318] border-[#F3A89B]',
  Medium: 'bg-[#FDF2E3] text-[#9A4707] border-[#EBC28E]',
  Low: 'bg-[#E6F4ED] text-[#185A3B] border-[#95D2B5]',
};

export const OverviewPage: React.FC<OverviewPageProps> = ({
  tasks,
  onNavigateWeek,
  onToggleTaskDone,
  onInspectTask,
}) => {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'done').length;
  const assignedTasks = tasks.filter((t) => t.assignee !== null).length;
  const progressPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const scrollToBreakdown = (weekId: WeekId) => {
    const el = document.getElementById(`breakdown-${weekId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Asymmetric Editorial Masthead */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-12 grid grid-cols-1 gap-8 border-b-2 border-[#14191F] pb-10 lg:grid-cols-12 lg:items-end"
      >
        <div className="lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="font-mono-code inline-flex items-center gap-1.5 rounded-[3px] bg-[#14191F] px-2.5 py-1 text-[11px] font-semibold tracking-wider text-[#FFFDF9] uppercase">
              <BookOpen className="h-3.5 w-3.5" />
              {COURSE_META.university}
            </span>
            <span className="font-mono-code rounded-[3px] border border-[#14191F]/25 bg-[#FFFDF9] px-2.5 py-1 text-[11px] font-semibold text-[#4A525D]">
              {COURSE_META.instructor}
            </span>
            <span className="font-mono-code rounded-[3px] border border-[#1B4DFF]/30 bg-[#E9EFFF] px-2.5 py-1 text-[11px] font-semibold text-[#1B4DFF]">
              {COURSE_META.methodology} Workflow
            </span>
          </div>

          <h1 className="font-display text-4xl leading-[1.08] font-bold tracking-tight text-[#14191F] sm:text-5xl">
            Advanced Topics in Data Science{' '}
            <span className="italic text-[#1B4DFF]">Group Project</span>
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#4A525D]">
            Phase 1 Approved:{' '}
            <strong className="text-[#14191F]">{COURSE_META.selectedCase}</strong> — focusing on{' '}
            <strong className="text-[#14191F]">1 store</strong> with a{' '}
            <strong className="text-[#14191F]">80% / 10% / 10% random split</strong> and{' '}
            <strong className="text-[#14191F]">Multiple Linear Regression in JASP</strong> to cut
            perishable bakery waste (30.0% audited chain baseline; ₹883K cost), tracked from the
            Mon Dec 14 sprint through the Dec 27 final defense.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {TEAM_MEMBERS.map((member) => (
              <div
                key={member.id}
                className="flex items-center gap-2 rounded-full border border-[#D9D2C5] bg-[#FFFDF9] py-1 pr-3 pl-1.5"
              >
                <span
                  className="font-mono-code flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white"
                  style={{ backgroundColor: member.accentHex }}
                >
                  {member.id}
                </span>
                <span className="text-xs font-semibold text-[#14191F]">{member.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Dossier Card */}
        <div className="lg:col-span-5">
          <div className="rounded-[4px] border border-[#14191F] bg-[#FFFDF9] p-5 shadow-editorial-strong">
            <div className="flex items-center justify-between border-b border-[#D9D2C5] pb-3">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#D9381E]" />
                <span className="font-mono-code text-xs font-bold tracking-wider text-[#14191F] uppercase">
                  Mandatory Hand-In Dossier
                </span>
              </div>
              <span className="font-mono-code rounded-[3px] bg-[#FCEBE8] px-2 py-0.5 text-[11px] font-bold text-[#D9381E]">
                Due {COURSE_META.finalDeadline}
              </span>
            </div>

            <ul className="mt-3.5 space-y-2 text-xs leading-relaxed text-[#3B424C]">
              {COURSE_META.requiredSubmissions.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="font-mono-code mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] bg-[#EFEAE0] text-[10px] font-bold text-[#14191F]">
                    {idx + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 border-t border-[#D9D2C5] pt-3.5">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#14191F]">Overall Sprint Progress</span>
                <span className="font-mono-code font-bold text-[#1B4DFF]">
                  {progressPct}% · {completedTasks}/{totalTasks} done · {assignedTasks} assigned
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFEAE0] ring-1 ring-[#D9D2C5]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  className="h-full rounded-full bg-[#1B4DFF]"
                />
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* SECTION 1: PROJECT TIMELINE (HORIZONTAL ALTERNATING ZIG-ZAG) */}
      <section className="mb-16" aria-labelledby="timeline-heading">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono-code text-xs font-bold tracking-widest text-[#1B4DFF] uppercase">
              Section 01 · Interactive Roadmap
            </span>
            <h2
              id="timeline-heading"
              className="font-display mt-1 text-2xl font-bold text-[#14191F] sm:text-3xl"
            >
              Project Timeline (9 Dec – W5)
            </h2>
          </div>
          <p className="text-xs font-medium text-[#5B636E]">
            Click any week node to scroll to its breakdown, or jump straight into its workspace.
          </p>
        </div>

        {/* Desktop Zig-Zag Horizontal Track */}
        <div className="relative hidden rounded-[12px] border border-[#D9D2C5] bg-[#FFFDF9]/90 px-6 py-10 shadow-soft-paper lg:block">
          {/* Central Horizontal Axis Line */}
          <div className="pointer-events-none absolute top-1/2 right-12 left-12 h-[2px] -translate-y-1/2 bg-[#14191F]" />
          <div className="pointer-events-none absolute top-1/2 left-10 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-[#14191F] bg-[#FFFDF9]" />
          <div className="pointer-events-none absolute top-1/2 right-10 h-3 w-3 -translate-y-1/2 rounded-full bg-[#14191F]" />

          <div className="grid grid-cols-5 gap-4">
            {WEEKS.map((week, idx) => {
              const isAbove = idx % 2 === 0; // DEC9, W3, W5 above; W2, W4 below
              const weekTasks = tasks.filter((t) => t.weekId === week.id);
              const weekDone = weekTasks.filter((t) => t.status === 'done').length;
              const weekPool = weekTasks.filter((t) => t.assignee === null).length;

              return (
                <div
                  key={week.id}
                  className="grid grid-rows-[1fr_44px_1fr] items-center"
                >
                  {/* Top Half Slot */}
                  <div className={`flex flex-col items-center ${isAbove ? 'justify-end pb-3' : ''}`}>
                    {isAbove && (
                      <motion.div
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.08 }}
                        onClick={() => scrollToBreakdown(week.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') scrollToBreakdown(week.id);
                        }}
                        className="group w-full cursor-pointer rounded-[10px] border border-[#14191F] bg-[#FFFDF9] p-4 shadow-editorial transition-all duration-150 hover:-translate-y-1 hover:shadow-editorial-strong"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="font-mono-code rounded-[4px] px-2 py-0.5 text-xs font-bold text-white"
                            style={{ backgroundColor: week.accentColor }}
                          >
                            {week.label}
                          </span>
                          <span className="font-mono-code flex items-center gap-1 text-[11px] font-medium text-[#5B636E]">
                            <Calendar className="h-3 w-3" />
                            {week.dateRange}
                          </span>
                        </div>
                        <h3 className="font-display mt-2.5 text-[14px] leading-snug font-bold text-[#14191F] group-hover:text-[#1B4DFF]">
                          {week.title}
                        </h3>
                        <div className="mt-3 flex items-center justify-between border-t border-[#EFEAE0] pt-2.5 text-[11px]">
                          <span className="font-mono-code text-[#5B636E]">
                            {weekDone}/{weekTasks.length} done · {weekPool} pool
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onNavigateWeek(week.id);
                            }}
                            className="inline-flex items-center gap-1 font-semibold text-[#1B4DFF] hover:underline"
                          >
                            Board <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </div>

                  {/* Center Axis Node & Vertical Stem */}
                  <div className="relative flex h-full flex-col items-center justify-center">
                    {isAbove ? (
                      <div
                        className="absolute top-0 h-1/2 w-[2px]"
                        style={{ backgroundColor: week.accentColor }}
                      />
                    ) : (
                      <div
                        className="absolute bottom-0 h-1/2 w-[2px]"
                        style={{ backgroundColor: week.accentColor }}
                      />
                    )}
                    <button
                      onClick={() => scrollToBreakdown(week.id)}
                      aria-label={`Scroll to ${week.label} breakdown`}
                      className="font-mono-code relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#14191F] bg-[#FFFDF9] text-[10px] font-bold text-[#14191F] transition-transform hover:scale-110"
                      style={{ boxShadow: `0 0 0 4px #FFFDF9, 0 0 0 6px ${week.accentColor}40` }}
                    >
                      {week.id === 'DEC9' ? '9D' : week.id}
                    </button>
                  </div>

                  {/* Bottom Half Slot */}
                  <div className={`flex flex-col items-center ${!isAbove ? 'justify-start pt-3' : ''}`}>
                    {!isAbove && (
                      <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.08 }}
                        onClick={() => scrollToBreakdown(week.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') scrollToBreakdown(week.id);
                        }}
                        className="group w-full cursor-pointer rounded-[10px] border border-[#14191F] bg-[#FFFDF9] p-4 shadow-editorial transition-all duration-150 hover:-translate-y-1 hover:shadow-editorial-strong"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="font-mono-code rounded-[4px] px-2 py-0.5 text-xs font-bold text-white"
                            style={{ backgroundColor: week.accentColor }}
                          >
                            {week.label}
                          </span>
                          <span className="font-mono-code flex items-center gap-1 text-[11px] font-medium text-[#5B636E]">
                            <Calendar className="h-3 w-3" />
                            {week.dateRange}
                          </span>
                        </div>
                        <h3 className="font-display mt-2.5 text-[14px] leading-snug font-bold text-[#14191F] group-hover:text-[#1B4DFF]">
                          {week.title}
                        </h3>
                        <div className="mt-3 flex items-center justify-between border-t border-[#EFEAE0] pt-2.5 text-[11px]">
                          <span className="font-mono-code text-[#5B636E]">
                            {weekDone}/{weekTasks.length} done · {weekPool} pool
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onNavigateWeek(week.id);
                            }}
                            className="inline-flex items-center gap-1 font-semibold text-[#1B4DFF] hover:underline"
                          >
                            Board <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile / Tablet Compact Timeline */}
        <div className="relative space-y-4 pl-6 lg:hidden">
          <div className="absolute top-3 bottom-3 left-2.5 w-[2px] bg-[#14191F]" />
          {WEEKS.map((week) => {
            const weekTasks = tasks.filter((t) => t.weekId === week.id);
            const weekDone = weekTasks.filter((t) => t.status === 'done').length;
            return (
              <div
                key={week.id}
                onClick={() => scrollToBreakdown(week.id)}
                className="relative cursor-pointer rounded-[10px] border border-[#14191F] bg-[#FFFDF9] p-4 shadow-editorial"
              >
                <span
                  className="absolute top-5 -left-[22px] h-3.5 w-3.5 rounded-full border-2 border-[#14191F]"
                  style={{ backgroundColor: week.accentColor }}
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="font-mono-code rounded-[4px] px-2 py-0.5 text-xs font-bold text-white"
                      style={{ backgroundColor: week.accentColor }}
                    >
                      {week.id}
                    </span>
                    <span className="font-mono-code text-xs text-[#5B636E]">
                      {week.dateRange}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNavigateWeek(week.id);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B4DFF]"
                  >
                    Open Workspace <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                <h3 className="font-display mt-2 text-base font-bold text-[#14191F]">
                  {week.title}
                </h3>
                <p className="font-mono-code mt-1 text-[11px] text-[#5B636E]">
                  {weekDone}/{weekTasks.length} tasks completed
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: WEEKLY BREAKDOWN & OBJECTIVES */}
      <section aria-labelledby="breakdown-heading">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono-code text-xs font-bold tracking-widest text-[#D9381E] uppercase">
              Section 02 · Detailed Weekly Scope
            </span>
            <h2
              id="breakdown-heading"
              className="font-display mt-1 text-2xl font-bold text-[#14191F] sm:text-3xl"
            >
              Weekly Breakdown &amp; Objectives
            </h2>
          </div>
          <p className="text-xs font-medium text-[#5B636E]">
            Check off tasks directly here or click a task to inspect its full CRISP-DM job
            description.
          </p>
        </div>

        <div className="relative space-y-10">
          {/* Vertical Spine on Desktop */}
          <div className="pointer-events-none absolute top-6 bottom-6 left-7 hidden w-[2px] bg-[#D9D2C5] md:block" />

          {WEEKS.map((week, idx) => {
            const weekTasks = tasks.filter((t) => t.weekId === week.id);
            const weekDone = weekTasks.filter((t) => t.status === 'done').length;

            return (
              <motion.article
                key={week.id}
                id={`breakdown-${week.id}`}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                className="relative scroll-mt-24 md:pl-20"
              >
                {/* Left Index Marker */}
                <div
                  className="font-mono-code absolute top-6 left-0 hidden h-14 w-14 flex-col items-center justify-center rounded-[6px] border-2 border-[#14191F] bg-[#FFFDF9] shadow-[3px_3px_0px_#14191F] md:flex"
                >
                  <span className="text-[9px] font-semibold text-[#5B636E]">
                    {week.id === 'DEC9' ? 'PITCH' : 'PHASE'}
                  </span>
                  <span
                    className="text-base leading-none font-bold"
                    style={{ color: week.accentColor }}
                  >
                    {week.id === 'DEC9' ? '9D' : `0${idx + 1}`}
                  </span>
                </div>

                {/* Main Weekly Card */}
                <div className="overflow-hidden rounded-[12px] border border-[#14191F] bg-[#FFFDF9] shadow-editorial">
                  {/* Top Accent Strip */}
                  <div className="h-1.5 w-full" style={{ backgroundColor: week.accentColor }} />

                  <div className="p-5 sm:p-7">
                    {/* Card Header */}
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFEAE0] pb-5">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="font-mono-code rounded-[4px] px-2.5 py-0.5 text-xs font-bold text-white"
                            style={{ backgroundColor: week.accentColor }}
                          >
                            {week.id}
                          </span>
                          <span className="font-mono-code inline-flex items-center gap-1 rounded-[4px] border border-[#D9D2C5] bg-[#F7F5F0] px-2.5 py-0.5 text-xs font-medium text-[#4A525D]">
                            <Calendar className="h-3 w-3" />
                            {week.dateRange}
                          </span>
                          <span className="font-mono-code rounded-[4px] bg-[#EFEAE0] px-2.5 py-0.5 text-xs font-semibold text-[#14191F]">
                            {week.crispPhase}
                          </span>
                        </div>
                        <h3 className="font-display mt-2.5 text-xl font-bold text-[#14191F] sm:text-2xl">
                          {week.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="font-mono-code text-xs font-bold text-[#14191F]">
                            {weekDone}/{weekTasks.length} Done
                          </div>
                          <div className="text-[11px] text-[#5B636E]">{week.milestoneTag}</div>
                        </div>
                        <button
                          onClick={() => onNavigateWeek(week.id)}
                          className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#14191F] bg-[#14191F] px-3.5 py-2 text-xs font-semibold text-[#FFFDF9] transition-all hover:-translate-y-0.5 hover:bg-[#1B4DFF] hover:border-[#1B4DFF]"
                        >
                          Open {week.id} Workspace
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Main Objective / Goal Callout Box */}
                    <div
                      className="mt-5 rounded-[4px] border-l-4 bg-[#F7F5F0] p-4 sm:p-5"
                      style={{ borderLeftColor: week.accentColor }}
                    >
                      <div className="flex items-center gap-2 text-xs font-bold tracking-wider uppercase" style={{ color: week.accentColor }}>
                        <Target className="h-4 w-4" />
                        Main Objective &amp; Primary Deliverable
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-[#252B33]">
                        {week.objective}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#D9D2C5] pt-2.5 text-xs text-[#4A525D]">
                        <span className="font-mono-code font-bold text-[#14191F] uppercase">
                          Expected Output:
                        </span>
                        <span>{week.deliverableSummary}</span>
                      </div>
                    </div>

                    {/* Detailed Task Checklist */}
                    <div className="mt-6">
                      <div className="mb-3 flex items-center justify-between">
                        <h4 className="font-mono-code text-xs font-bold tracking-wider text-[#5B636E] uppercase">
                          Detailed Task Checklist ({weekTasks.length} Jobs)
                        </h4>
                        <span className="text-[11px] text-[#767D86]">
                          Synced live with {week.id} Job List
                        </span>
                      </div>

                      <div className="divide-y divide-[#EFEAE0] rounded-[8px] border border-[#D9D2C5] bg-[#FFFDF9]">
                        {weekTasks.map((task) => {
                          const isDone = task.status === 'done';
                          const member = TEAM_MEMBERS.find((m) => m.id === task.assignee);

                          return (
                            <div
                              key={task.id}
                              className={`flex flex-col gap-2.5 p-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                                isDone ? 'bg-[#F7F5F0]/80' : 'hover:bg-[#F7F5F0]/50'
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <button
                                  type="button"
                                  onClick={() => onToggleTaskDone(task.id)}
                                  aria-label={`Mark ${task.title} as ${isDone ? 'to do' : 'done'}`}
                                  className="mt-0.5 shrink-0 text-[#4A525D] transition-transform hover:scale-110 hover:text-[#1F6E4A]"
                                >
                                  {isDone ? (
                                    <CheckCircle2 className="h-5 w-5 text-[#1F6E4A]" />
                                  ) : (
                                    <Circle className="h-5 w-5" />
                                  )}
                                </button>
                                <div>
                                  <button
                                    type="button"
                                    onClick={() => onInspectTask(task)}
                                    className={`text-left text-sm font-semibold transition-colors hover:text-[#1B4DFF] ${
                                      isDone ? 'text-[#767D86] line-through' : 'text-[#14191F]'
                                    }`}
                                  >
                                    {task.title}
                                  </button>
                                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#5B636E]">
                                    <span className="font-mono-code">{task.reportSection}</span>
                                    <span>·</span>
                                    <span className="inline-flex items-center gap-1">
                                      <Clock className="h-3 w-3" />
                                      {task.estimatedHours}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex shrink-0 flex-wrap items-center gap-2 pl-8 sm:pl-0">
                                <span
                                  className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${PRIORITY_STYLES[task.priority]}`}
                                >
                                  {task.priority}
                                </span>

                                {member ? (
                                  <span
                                    className="font-mono-code inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                                    style={{
                                      backgroundColor: member.softBgHex,
                                      borderColor: member.borderHex,
                                      color: member.accentHex,
                                    }}
                                  >
                                    <User className="h-3 w-3" />
                                    {member.id} · {member.name.split(' ')[0]}
                                  </span>
                                ) : (
                                  <span className="font-mono-code rounded-full border border-dashed border-[#BDB5A6] bg-[#F7F5F0] px-2.5 py-0.5 text-[11px] font-medium text-[#5B636E]">
                                    Log Task
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
