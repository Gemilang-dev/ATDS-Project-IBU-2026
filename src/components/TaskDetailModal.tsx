import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  CheckSquare,
  Clock,
  ExternalLink,
  Layers,
  ListChecks,
  PlayCircle,
  User,
} from 'lucide-react';
import { Task } from '../types';
import { TEAM_MEMBERS } from '../data/projectData';

interface TaskDetailModalProps {
  task: Task | null;
  onClose: () => void;
}

const PRIORITY_BADGE: Record<string, string> = {
  High: 'bg-[#FCEBE8] text-[#B42318] border-[#F3A89B]',
  Medium: 'bg-[#FDF2E3] text-[#9A4707] border-[#EBC28E]',
  Low: 'bg-[#E6F4ED] text-[#185A3B] border-[#95D2B5]',
};

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({ task, onClose }) => {
  const assignee = task?.assignee
    ? TEAM_MEMBERS.find((m) => m.id === task.assignee) ?? null
    : null;

  return (
    <AnimatePresence>
      {task && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14191F]/50 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-[12px] border-2 border-[#14191F] bg-[#FFFDF9] shadow-editorial-strong"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#D9D2C5] bg-[#F7F5F0] px-6 py-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-code rounded-[4px] bg-[#14191F] px-2 py-0.5 text-xs font-bold text-[#FFFDF9]">
                    {task.weekId}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${PRIORITY_BADGE[task.priority]}`}
                  >
                    {task.priority} Priority
                  </span>
                  <span className="font-mono-code inline-flex items-center gap-1 rounded-[4px] border border-[#D9D2C5] bg-[#FFFDF9] px-2 py-0.5 text-[11px] font-medium text-[#4A525D]">
                    <Clock className="h-3 w-3" />
                    {task.estimatedHours}
                  </span>
                  {assignee ? (
                    <span
                      className="font-mono-code inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{
                        backgroundColor: assignee.softBgHex,
                        borderColor: assignee.borderHex,
                        color: assignee.accentHex,
                      }}
                    >
                      <User className="h-3 w-3" />
                      {assignee.id} · {assignee.name}
                    </span>
                  ) : (
                    <span className="font-mono-code rounded-full border border-dashed border-[#BDB5A6] px-2.5 py-0.5 text-[11px] font-medium text-[#5B636E]">
                      In Log Task
                    </span>
                  )}
                </div>

                <h3 className="font-display mt-3 text-xl font-bold text-[#14191F] sm:text-2xl">
                  {task.title}
                </h3>
                <p className="font-mono-code mt-1 flex items-center gap-1.5 text-xs text-[#5B636E]">
                  <Layers className="h-3.5 w-3.5" />
                  {task.phase} · {task.reportSection}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="rounded-[6px] border border-[#D9D2C5] bg-[#FFFDF9] p-1.5 text-[#4A525D] hover:border-[#14191F] hover:text-[#14191F]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="space-y-6 p-6">
              <div>
                <h4 className="font-mono-code text-xs font-bold tracking-wider text-[#5B636E] uppercase">
                  Job Overview
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#252B33]">{task.summary}</p>
              </div>

              {task.videoResources && task.videoResources.length > 0 && (
                <div className="rounded-[8px] border border-[#F3A89B] bg-[#FCEBE8]/55 p-4">
                  <h4 className="font-mono-code flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#B42318] uppercase">
                    <PlayCircle className="h-4 w-4" />
                    YouTube Tutorial Examples (Watch Before Starting)
                  </h4>
                  <div className="mt-2.5 space-y-2">
                    {task.videoResources.map((video, i) => (
                      <a
                        key={i}
                        href={video.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-start justify-between gap-3 rounded-[6px] border border-[#E7C6BF] bg-[#FFFDF9] p-3 transition-all hover:border-[#D9381E] hover:shadow-xs"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-sm font-bold text-[#14191F] group-hover:text-[#D9381E]">
                            <PlayCircle className="h-4 w-4 shrink-0 text-[#D9381E]" />
                            <span className="truncate">{video.title}</span>
                          </div>
                          <p className="font-mono-code mt-0.5 text-[11px] font-semibold text-[#5B636E]">
                            Channel: {video.channel}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#4A525D]">
                            {video.note}
                          </p>
                        </div>
                        <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-[#5B636E] group-hover:text-[#D9381E]" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4 className="font-mono-code flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#1B4DFF] uppercase">
                  <ListChecks className="h-4 w-4" />
                  Step-by-Step Execution Guide
                </h4>
                <ol className="mt-2.5 space-y-2.5">
                  {task.steps.map((step, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 rounded-[6px] border border-[#EFEAE0] bg-[#F7F5F0]/70 p-3 text-sm leading-relaxed text-[#252B33]"
                    >
                      <span className="font-mono-code mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] bg-[#14191F] text-[11px] font-bold text-[#FFFDF9]">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-[8px] border border-[#95D2B5] bg-[#E6F4ED]/65 p-4">
                <h4 className="font-mono-code flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#1F6E4A] uppercase">
                  <CheckSquare className="h-4 w-4" />
                  Expected Deliverables &amp; Acceptance Criteria
                </h4>
                <ul className="mt-2.5 space-y-1.5 text-sm text-[#143927]">
                  {task.deliverables.map((del, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1F6E4A]" />
                      <span>{del}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
