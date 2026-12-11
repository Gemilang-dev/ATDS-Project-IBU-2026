import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import {
  GripVertical,
  Clock,
  Eye,
  Undo2,
  CheckCircle2,
  CircleDot,
  Circle,
  PlayCircle,
  ExternalLink,
} from 'lucide-react';
import { Task, TaskStatus } from '../types';

interface TaskCardProps {
  task: Task;
  variant: 'column' | 'pool';
  onStatusChange?: (taskId: string, status: TaskStatus) => void;
  onUnassign?: (taskId: string) => void;
  onInspect: (task: Task) => void;
  isOverlay?: boolean;
}

const PRIORITY_BADGE: Record<string, string> = {
  High: 'bg-[#FCEBE8] text-[#B42318] border-[#F3A89B]',
  Medium: 'bg-[#FDF2E3] text-[#9A4707] border-[#EBC28E]',
  Low: 'bg-[#E6F4ED] text-[#185A3B] border-[#95D2B5]',
};

const STATUS_OPTIONS: { value: TaskStatus; label: string; activeClass: string }[] = [
  {
    value: 'todo',
    label: 'To Do',
    activeClass: 'bg-[#14191F] text-[#FFFDF9] border-[#14191F]',
  },
  {
    value: 'in_progress',
    label: 'In Progress',
    activeClass: 'bg-[#B45309] text-[#FFFDF9] border-[#B45309]',
  },
  {
    value: 'done',
    label: 'Done',
    activeClass: 'bg-[#1F6E4A] text-[#FFFDF9] border-[#1F6E4A]',
  },
];

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  variant,
  onStatusChange,
  onUnassign,
  onInspect,
  isOverlay = false,
}) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    disabled: isOverlay,
  });

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging && !isOverlay ? 0.35 : 1,
  };

  const isDone = task.status === 'done';

  return (
    <div
      ref={isOverlay ? undefined : setNodeRef}
      style={isOverlay ? undefined : style}
      className={`group relative rounded-[10px] border bg-[#FFFDF9] transition-all ${
        isOverlay
          ? 'w-[280px] rotate-1 cursor-grabbing border-[#14191F] shadow-editorial-strong ring-2 ring-[#1B4DFF]/30'
          : variant === 'pool'
          ? 'w-[270px] shrink-0 cursor-grab border-[#14191F]/80 shadow-[3px_3px_0px_rgba(20,25,31,0.12)] hover:-translate-y-0.5 hover:border-[#14191F] hover:shadow-[4px_4px_0px_#14191F] active:cursor-grabbing'
          : 'w-full cursor-grab border-[#D9D2C5] shadow-[0_2px_6px_rgba(20,25,31,0.05)] hover:border-[#14191F] hover:shadow-[3px_3px_0px_rgba(20,25,31,0.12)] active:cursor-grabbing'
      } ${isDone && variant === 'column' ? 'bg-[#F7F5F0]/90' : ''}`}
      {...(isOverlay ? {} : listeners)}
      {...(isOverlay ? {} : attributes)}
    >
      <div className="p-3.5">
        {/* Top Meta Row */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase ${PRIORITY_BADGE[task.priority]}`}
            >
              {task.priority}
            </span>
            <span className="font-mono-code inline-flex items-center gap-1 rounded-[4px] bg-[#EFEAE0] px-1.5 py-0.5 text-[10px] font-semibold text-[#4A525D]">
              <Clock className="h-2.5 w-2.5" />
              {task.estimatedHours}
            </span>
          </div>

          <div className="flex items-center gap-1 text-[#767D86]">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onInspect(task);
              }}
              title="View full job description"
              className="rounded-[4px] p-1 text-[#5B636E] transition-colors hover:bg-[#EFEAE0] hover:text-[#1B4DFF]"
            >
              <Eye className="h-3.5 w-3.5" />
            </button>
            {variant === 'column' && onUnassign && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onUnassign(task.id);
                }}
                title="Move back to Log Task"
                className="rounded-[4px] p-1 text-[#5B636E] transition-colors hover:bg-[#FCEBE8] hover:text-[#D9381E]"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
            )}
            <GripVertical className="h-4 w-4 text-[#A59E91]" />
          </div>
        </div>

        {/* Title */}
        <h4
          className={`mt-2 text-[13.5px] leading-snug font-bold ${
            isDone && variant === 'column'
              ? 'text-[#6C737E] line-through'
              : 'text-[#14191F]'
          }`}
        >
          {task.title}
        </h4>

        {/* Report Section & Phase */}
        <p className="font-mono-code mt-1.5 text-[10.5px] font-medium text-[#5B636E]">
          {task.reportSection}
        </p>

        {/* Pool Summary Snippet */}
        {variant === 'pool' && (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#4A525D]">
            {task.summary}
          </p>
        )}

        {/* Quick YouTube Tutorial Button */}
        {task.videoResources && task.videoResources.length > 0 && (
          <div className="mt-2.5 flex items-center gap-1.5">
            <a
              href={task.videoResources[0].url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              title={task.videoResources[0].title}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[6px] border border-[#F3A89B] bg-[#FCEBE8] px-2.5 py-1.5 text-[11px] font-bold text-[#B42318] transition-colors hover:border-[#D9381E] hover:bg-[#D9381E] hover:text-white"
            >
              <PlayCircle className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                YouTube Tutorial{task.videoResources.length > 1 ? ` (${task.videoResources.length})` : ''}
              </span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
            {task.videoResources.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onInspect(task);
                }}
                onPointerDown={(e) => e.stopPropagation()}
                title="View all tutorial videos & step-by-step guide"
                className="rounded-[6px] border border-[#D9D2C5] bg-[#F7F5F0] px-2 py-1.5 text-[10px] font-bold text-[#4A525D] transition-colors hover:border-[#14191F] hover:text-[#14191F]"
              >
                All
              </button>
            )}
          </div>
        )}

        {/* Status Toggles (Only when assigned in member column) */}
        {variant === 'column' && onStatusChange && (
          <div className="mt-3 flex items-center gap-1 border-t border-[#EFEAE0] pt-2.5">
            {STATUS_OPTIONS.map((opt) => {
              const active = task.status === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onStatusChange(task.id, opt.value);
                  }}
                  className={`flex flex-1 items-center justify-center gap-1 rounded-[5px] border px-1.5 py-1 text-[10px] font-bold transition-all ${
                    active
                      ? opt.activeClass
                      : 'border-[#D9D2C5] bg-[#F7F5F0] text-[#5B636E] hover:border-[#14191F]/40 hover:text-[#14191F]'
                  }`}
                >
                  {opt.value === 'done' && <CheckCircle2 className="h-2.5 w-2.5" />}
                  {opt.value === 'in_progress' && <CircleDot className="h-2.5 w-2.5" />}
                  {opt.value === 'todo' && <Circle className="h-2.5 w-2.5" />}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
