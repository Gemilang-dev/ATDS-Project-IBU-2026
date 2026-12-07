import React, { useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { motion } from 'framer-motion';
import {
  Calendar,
  Dices,
  Inbox,
  Sparkles,
  Target,
  CheckCircle2,
  Move,
} from 'lucide-react';
import { MemberId, Task, TaskStatus, TeamMember, WeekConfig } from '../types';
import { TEAM_MEMBERS } from '../data/projectData';
import { TaskCard } from './TaskCard';

interface WeeklyWorkspaceProps {
  week: WeekConfig;
  tasks: Task[];
  onAssignTask: (taskId: string, memberId: MemberId | null) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onOpenSpinWheel: (member: TeamMember) => void;
  onInspectTask: (task: Task) => void;
}

interface MemberColumnProps {
  member: TeamMember;
  tasks: Task[];
  hasPoolTasks: boolean;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onUnassign: (taskId: string) => void;
  onOpenSpinWheel: (member: TeamMember) => void;
  onInspectTask: (task: Task) => void;
}

const MemberColumn: React.FC<MemberColumnProps> = ({
  member,
  tasks,
  hasPoolTasks,
  onStatusChange,
  onUnassign,
  onOpenSpinWheel,
  onInspectTask,
}) => {
  const { setNodeRef, isOver } = useDroppable({ id: member.id });
  const doneCount = tasks.filter((t) => t.status === 'done').length;

  return (
    <div
      ref={setNodeRef}
      className={`flex min-h-[380px] flex-col rounded-[12px] border transition-all ${
        isOver
          ? 'border-[#1B4DFF] bg-[#E9EFFF]/65 shadow-[0_0_0_3px_rgba(27,77,255,0.2)]'
          : 'border-[#14191F] bg-[#FFFDF9] shadow-editorial'
      }`}
    >
      {/* Top Color Bar */}
      <div
        className="h-1.5 w-full rounded-t-[11px]"
        style={{ backgroundColor: member.accentHex }}
      />

      {/* Column Header */}
      <div className="border-b border-[#EFEAE0] p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className="font-mono-code flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-[#14191F] text-sm font-bold text-white shadow-[2px_2px_0px_#14191F]"
              style={{ backgroundColor: member.accentHex }}
            >
              {member.id}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-bold text-[#14191F]">{member.name}</h3>
              </div>
              <p className="text-[11px] font-medium text-[#5B636E]">{member.role}</p>
            </div>
          </div>

          <span className="font-mono-code rounded-full border border-[#D9D2C5] bg-[#F7F5F0] px-2 py-0.5 text-[11px] font-bold text-[#14191F]">
            {doneCount}/{tasks.length}
          </span>
        </div>

        {/* Pick Random for Me Trigger */}
        <button
          type="button"
          disabled={!hasPoolTasks}
          onClick={() => onOpenSpinWheel(member)}
          className={`mt-3.5 flex w-full items-center justify-center gap-2 rounded-[7px] border px-3 py-2 text-xs font-bold transition-all ${
            hasPoolTasks
              ? 'border-[#14191F] bg-[#F7F5F0] text-[#14191F] shadow-[2px_2px_0px_#14191F] hover:-translate-y-0.5 hover:bg-[#14191F] hover:text-[#FFFDF9] active:translate-y-0'
              : 'cursor-not-allowed border-[#D9D2C5] bg-[#F7F5F0]/60 text-[#9B9588]'
          }`}
        >
          <Dices className="h-4 w-4" />
          <span>{hasPoolTasks ? 'Pick Random for Me' : 'Log Task Pool Empty'}</span>
        </button>
      </div>

      {/* Drop Zone Task List */}
      <div className="flex flex-1 flex-col gap-3 p-3.5">
        {tasks.length === 0 ? (
          <div
            className={`flex flex-1 flex-col items-center justify-center rounded-[8px] border-2 border-dashed p-5 text-center transition-colors ${
              isOver
                ? 'border-[#1B4DFF] bg-[#FFFDF9]'
                : 'border-[#D9D2C5] bg-[#F7F5F0]/50'
            }`}
          >
            <Move className="mb-2 h-5 w-5 text-[#9B9588]" />
            <p className="text-xs font-semibold text-[#5B636E]">
              {isOver ? `Drop to assign to ${member.id}` : 'No jobs assigned yet'}
            </p>
            <p className="mt-1 text-[11px] text-[#8A8377]">
              Drag a card from Log Task below or spin the wheel
            </p>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              variant="column"
              onStatusChange={onStatusChange}
              onUnassign={onUnassign}
              onInspect={onInspectTask}
            />
          ))
        )}
      </div>
    </div>
  );
};

export const WeeklyWorkspace: React.FC<WeeklyWorkspaceProps> = ({
  week,
  tasks,
  onAssignTask,
  onStatusChange,
  onOpenSpinWheel,
  onInspectTask,
}) => {
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    })
  );

  const { setNodeRef: setPoolRef, isOver: isOverPool } = useDroppable({
    id: 'LOG_TASK',
  });

  const poolTasks = tasks.filter((t) => t.assignee === null);
  const doneCount = tasks.filter((t) => t.status === 'done').length;
  const activeTask = activeTaskId ? tasks.find((t) => t.id === activeTaskId) ?? null : null;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveTaskId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTaskId(null);
    if (!over) return;

    const draggedTaskId = String(active.id);
    const targetId = String(over.id);

    if (targetId === 'LOG_TASK') {
      onAssignTask(draggedTaskId, null);
    } else if (['S1', 'S2', 'S3', 'S4'].includes(targetId)) {
      onAssignTask(draggedTaskId, targetId as MemberId);
    }
  };

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-7 sm:px-6 lg:px-8">
      {/* Workspace Header */}
      <motion.section
        key={week.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mb-7 rounded-[12px] border border-[#14191F] bg-[#FFFDF9] p-5 shadow-editorial sm:p-6"
      >
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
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

            <h1 className="font-display mt-2.5 text-3xl font-bold tracking-tight text-[#14191F] sm:text-4xl">
              {week.id === 'DEC9' ? '9 Dec — Presentation Slide Split' : `${week.label} — Job List`}
            </h1>
            <p className="mt-1 text-sm font-medium text-[#4A525D]">{week.title}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-[8px] border border-[#D9D2C5] bg-[#F7F5F0] px-3.5 py-2">
              <div className="font-mono-code text-[10px] font-bold tracking-wider text-[#5B636E] uppercase">
                Completed
              </div>
              <div className="font-mono-code mt-0.5 flex items-center gap-1.5 text-base font-bold text-[#1F6E4A]">
                <CheckCircle2 className="h-4 w-4" />
                {doneCount} / {tasks.length}
              </div>
            </div>
            <div className="rounded-[8px] border border-[#D9D2C5] bg-[#F7F5F0] px-3.5 py-2">
              <div className="font-mono-code text-[10px] font-bold tracking-wider text-[#5B636E] uppercase">
                Unassigned Pool
              </div>
              <div className="font-mono-code mt-0.5 flex items-center gap-1.5 text-base font-bold text-[#1B4DFF]">
                <Inbox className="h-4 w-4" />
                {poolTasks.length} jobs
              </div>
            </div>
          </div>
        </div>

        {/* Concise Objective Strip */}
        <div
          className="mt-4 flex items-start gap-2.5 rounded-[6px] border-l-4 bg-[#F7F5F0] px-3.5 py-2.5 text-xs leading-relaxed text-[#3B424C]"
          style={{ borderLeftColor: week.accentColor }}
        >
          <Target className="mt-0.5 h-4 w-4 shrink-0" style={{ color: week.accentColor }} />
          <div>
            <span className="font-bold text-[#14191F]">Week Objective: </span>
            {week.objective}
          </div>
        </div>
      </motion.section>

      {/* Drag & Drop Board */}
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        {/* TOP/MAIN AREA: Team Member Columns (S1 - S4) */}
        <section aria-label="Team Member Columns" className="mb-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-mono-code text-xs font-bold tracking-widest text-[#4A525D] uppercase">
              Team Member Columns (Drag Tasks Here or Spin Wheel)
            </h2>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5B636E]">
              <Sparkles className="h-3.5 w-3.5 text-[#1B4DFF]" />
              Drag cards between S1–S4 or back to Log Task anytime
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {TEAM_MEMBERS.map((member) => (
              <MemberColumn
                key={member.id}
                member={member}
                tasks={tasks.filter((t) => t.assignee === member.id)}
                hasPoolTasks={poolTasks.length > 0}
                onStatusChange={onStatusChange}
                onUnassign={(taskId) => onAssignTask(taskId, null)}
                onOpenSpinWheel={onOpenSpinWheel}
                onInspectTask={onInspectTask}
              />
            ))}
          </div>
        </section>

        {/* BOTTOM AREA: Unassigned Task Pool / "Log Task" */}
        <section aria-label="Log Task Backlog Pool">
          <div
            ref={setPoolRef}
            className={`rounded-[12px] border-2 transition-all ${
              isOverPool
                ? 'border-[#1B4DFF] bg-[#E9EFFF]/70 shadow-[0_0_0_4px_rgba(27,77,255,0.16)]'
                : 'border-[#14191F] bg-[#EFEAE0]/90 shadow-editorial'
            }`}
          >
            {/* Tray Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#14191F]/15 px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#14191F] bg-[#14191F] text-[#FFFDF9]">
                  <Inbox className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-lg font-bold text-[#14191F]">
                      Log Task
                    </h2>
                    <span className="font-mono-code rounded-full bg-[#14191F] px-2.5 py-0.5 text-[11px] font-bold text-[#FFFDF9]">
                      {poolTasks.length} Unassigned
                    </span>
                  </div>
                  <p className="text-xs text-[#4A525D]">
                    Backlog pool for {week.label} — drag any job up into S1, S2, S3, or S4, or
                    use &ldquo;Pick Random for Me&rdquo;.
                  </p>
                </div>
              </div>

              {isOverPool && (
                <span className="font-mono-code rounded-full bg-[#1B4DFF] px-3 py-1 text-xs font-bold text-white">
                  Drop here to return to Log Task
                </span>
              )}
            </div>

            {/* Horizontal Draggable Cards Tray */}
            <div className="tray-scroll overflow-x-auto p-5">
              {poolTasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-[8px] border-2 border-dashed border-[#BDB5A6] bg-[#FFFDF9]/70 py-10 text-center">
                  <CheckCircle2 className="mb-2 h-7 w-7 text-[#1F6E4A]" />
                  <p className="font-display text-base font-bold text-[#14191F]">
                    All {week.id} jobs have been assigned!
                  </p>
                  <p className="mt-1 text-xs text-[#5B636E]">
                    Drag any card back into this tray if you need to redistribute workload.
                  </p>
                </div>
              ) : (
                <div className="flex items-stretch gap-4 pb-1">
                  {poolTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      variant="pool"
                      onInspect={onInspectTask}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Smooth Drag Overlay */}
        <DragOverlay dropAnimation={null}>
          {activeTask ? (
            <TaskCard
              task={activeTask}
              variant={activeTask.assignee ? 'column' : 'pool'}
              onInspect={onInspectTask}
              isOverlay
            />
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
};
