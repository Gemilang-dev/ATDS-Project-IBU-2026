import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  CheckCircle2,
  CheckSquare,
  Clock,
  Dices,
  ExternalLink,
  Layers,
  ListChecks,
  PlayCircle,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { Task, TeamMember, WeekConfig } from '../types';

interface SpinWheelModalProps {
  isOpen: boolean;
  member: TeamMember | null;
  week: WeekConfig;
  poolTasks: Task[];
  onClose: () => void;
  onConfirmAssign: (taskId: string, memberId: TeamMember['id']) => void;
}

// Curated editorial palette — zero purple gradients
const WHEEL_COLORS = [
  '#1B4DFF', // Cobalt
  '#1F6E4A', // Forest Sage
  '#D9381E', // Vermilion
  '#B45309', // Ochre
  '#1A535C', // Deep Teal
  '#2D3748', // Ink Slate
  '#9B3D26', // Terracotta
];

const PRIORITY_BADGE: Record<string, string> = {
  High: 'bg-[#FCEBE8] text-[#B42318] border-[#F3A89B]',
  Medium: 'bg-[#FDF2E3] text-[#9A4707] border-[#EBC28E]',
  Low: 'bg-[#E6F4ED] text-[#185A3B] border-[#95D2B5]',
};

function polarToCartesian(cx: number, cy: number, r: number, angleDegFromTop: number) {
  const rad = ((angleDegFromTop - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlice(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    `M ${cx} ${cy}`,
    `L ${start.x} ${start.y}`,
    `A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`,
    'Z',
  ].join(' ');
}

export const SpinWheelModal: React.FC<SpinWheelModalProps> = ({
  isOpen,
  member,
  week,
  poolTasks,
  onClose,
  onConfirmAssign,
}) => {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      setRotation(0);
      setIsSpinning(false);
      setSelectedTask(null);
    }
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [isOpen, member?.id, week.id]);

  const handleSpin = () => {
    if (isSpinning || poolTasks.length === 0) return;

    setIsSpinning(true);
    setSelectedTask(null);

    const n = poolTasks.length;
    const winningIndex = Math.floor(Math.random() * n);
    const sliceAngle = 360 / n;
    const sliceCenter = winningIndex * sliceAngle + sliceAngle / 2;

    // Small safe jitter inside the winning slice so pointer never lands on a border
    const maxJitter = Math.min(sliceAngle * 0.25, 14);
    const jitter = (Math.random() * 2 - 1) * maxJitter;

    // Target wheel angle mod 360 so winning slice center aligns under 12 o'clock pointer
    const targetMod = (360 - ((sliceCenter + jitter + 360) % 360)) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = (targetMod - currentMod + 360) % 360;
    const extraSpins = 360 * 5; // 5 full rotations

    setRotation((prev) => prev + extraSpins + delta);

    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setIsSpinning(false);
      setSelectedTask(poolTasks[winningIndex]);
      window.setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 120);
    }, 4250);
  };

  const n = poolTasks.length;
  const sliceAngle = n > 0 ? 360 / n : 360;
  const cx = 175;
  const cy = 175;
  const radius = 160;

  return (
    <AnimatePresence>
      {isOpen && member && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={isSpinning ? undefined : onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14191F]/55 p-3 backdrop-blur-xs sm:p-5"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 18 }}
            transition={{ duration: 0.24 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-[14px] border-2 border-[#14191F] bg-[#FFFDF9] shadow-editorial-strong"
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-[#14191F] bg-[#F7F5F0] px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <div
                  className="font-mono-code flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#14191F] text-sm font-bold text-white shadow-[2px_2px_0px_#14191F]"
                  style={{ backgroundColor: member.accentHex }}
                >
                  {member.id}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-lg font-bold text-[#14191F] sm:text-xl">
                      Pick Random for {member.name}
                    </h2>
                    <span className="font-mono-code rounded-[4px] bg-[#EFEAE0] px-2 py-0.5 text-[11px] font-bold text-[#14191F]">
                      {week.id}
                    </span>
                  </div>
                  <p className="text-xs text-[#5B636E]">
                    Spinning from {poolTasks.length} remaining unassigned job
                    {poolTasks.length === 1 ? '' : 's'} in Log Task
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={isSpinning}
                onClick={onClose}
                aria-label="Close Spin Wheel"
                className="rounded-[6px] border border-[#D9D2C5] bg-[#FFFDF9] p-1.5 text-[#4A525D] hover:border-[#14191F] hover:text-[#14191F] disabled:opacity-40"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 sm:p-7">
              {/* TOP: Interactive Spin Wheel Stage */}
              <div className="flex flex-col items-center rounded-[12px] border border-[#D9D2C5] bg-[#F7F5F0]/80 px-4 py-6">
                {/* Pointer Triangle */}
                <div className="relative z-10 -mb-3 flex flex-col items-center">
                  <div className="h-0 w-0 border-x-[13px] border-t-[22px] border-x-transparent border-t-[#14191F] drop-shadow-sm" />
                </div>

                {/* SVG Wheel Container */}
                <div className="relative flex items-center justify-center">
                  <motion.div
                    animate={{ rotate: rotation }}
                    transition={{
                      duration: 4.2,
                      ease: [0.12, 0.85, 0.15, 1],
                    }}
                    className="relative h-[300px] w-[300px] sm:h-[350px] sm:w-[350px]"
                  >
                    <svg
                      viewBox="0 0 350 350"
                      className="h-full w-full drop-shadow-[0_10px_22px_rgba(20,25,31,0.16)]"
                    >
                      {/* Outer Ink Rim */}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={radius + 6}
                        fill="#14191F"
                      />

                      {n === 1 ? (
                        <g>
                          <circle
                            cx={cx}
                            cy={cy}
                            r={radius}
                            fill={WHEEL_COLORS[0]}
                            stroke="#FFFDF9"
                            strokeWidth="3"
                          />
                          <text
                            x={cx}
                            y={cy - 48}
                            textAnchor="middle"
                            fill="#FFFDF9"
                            fontSize="13"
                            fontWeight="700"
                            fontFamily="Bricolage Grotesque, sans-serif"
                          >
                            {poolTasks[0].shortLabel}
                          </text>
                        </g>
                      ) : (
                        poolTasks.map((task, i) => {
                          const start = i * sliceAngle;
                          const end = (i + 1) * sliceAngle;
                          const mid = start + sliceAngle / 2;
                          const color = WHEEL_COLORS[i % WHEEL_COLORS.length];
                          const labelPos = polarToCartesian(cx, cy, radius * 0.62, mid);

                          return (
                            <g key={task.id}>
                              <path
                                d={describeSlice(cx, cy, radius, start, end)}
                                fill={color}
                                stroke="#FFFDF9"
                                strokeWidth="2.5"
                              />
                              <text
                                x={labelPos.x}
                                y={labelPos.y}
                                fill="#FFFDF9"
                                fontSize={n > 6 ? '10.5' : '11.5'}
                                fontWeight="700"
                                textAnchor="middle"
                                dominantBaseline="middle"
                                fontFamily="Bricolage Grotesque, sans-serif"
                                transform={`rotate(${mid - 90}, ${labelPos.x}, ${labelPos.y})`}
                              >
                                {task.shortLabel.length > 18
                                  ? `${task.shortLabel.slice(0, 17)}…`
                                  : task.shortLabel}
                              </text>
                            </g>
                          );
                        })
                      )}

                      {/* Center Decorative Cap */}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={34}
                        fill="#FFFDF9"
                        stroke="#14191F"
                        strokeWidth="4"
                      />
                    </svg>
                  </motion.div>

                  {/* Center Static SPIN Button */}
                  <button
                    type="button"
                    onClick={handleSpin}
                    disabled={isSpinning || poolTasks.length === 0}
                    className="font-mono-code absolute z-10 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#14191F] bg-[#14191F] text-xs font-extrabold tracking-wider text-[#FFFDF9] shadow-md transition-transform hover:scale-105 hover:bg-[#1B4DFF] hover:border-[#1B4DFF] active:scale-95 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isSpinning ? '•••' : 'SPIN'}
                  </button>
                </div>

                {/* Primary SPIN CTA Below Wheel */}
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleSpin}
                    disabled={isSpinning || poolTasks.length === 0}
                    className="inline-flex items-center gap-2 rounded-[8px] border-2 border-[#14191F] bg-[#14191F] px-6 py-2.5 text-sm font-bold text-[#FFFDF9] shadow-[3px_3px_0px_#1B4DFF] transition-all hover:-translate-y-0.5 hover:bg-[#1B4DFF] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Dices className={`h-4 w-4 ${isSpinning ? 'animate-spin' : ''}`} />
                    <span>
                      {isSpinning
                        ? 'Spinning the Wheel...'
                        : selectedTask
                        ? 'Spin Again'
                        : 'SPIN THE WHEEL'}
                    </span>
                  </button>
                </div>
              </div>

              {/* BOTTOM: Result Banner & Detailed Job Description Panel */}
              <div ref={resultRef} className="mt-6">
                <AnimatePresence mode="wait">
                  {selectedTask && !isSpinning ? (
                    <motion.div
                      key={selectedTask.id}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden rounded-[12px] border-2 border-[#14191F] bg-[#FFFDF9] shadow-editorial"
                    >
                      {/* Highlighted Result Banner */}
                      <div
                        className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-white"
                        style={{ backgroundColor: member.accentHex }}
                      >
                        <div className="flex items-center gap-2.5">
                          <Sparkles className="h-5 w-5 shrink-0" />
                          <div>
                            <div className="font-mono-code text-[11px] font-semibold tracking-wider uppercase opacity-90">
                              Selected Job Result
                            </div>
                            <h3 className="font-display text-lg font-bold leading-snug sm:text-xl">
                              Assigned to {member.id} ({member.name}): {selectedTask.title}
                            </h3>
                          </div>
                        </div>
                      </div>

                      {/* Detailed Job Description Body */}
                      <div className="space-y-5 p-5 sm:p-6">
                        {/* Task Title, Priority & Metadata */}
                        <div className="flex flex-wrap items-center gap-2 border-b border-[#EFEAE0] pb-4">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${PRIORITY_BADGE[selectedTask.priority]}`}
                          >
                            {selectedTask.priority} Priority
                          </span>
                          <span className="font-mono-code inline-flex items-center gap-1 rounded-[4px] bg-[#EFEAE0] px-2.5 py-0.5 text-[11px] font-semibold text-[#14191F]">
                            <Layers className="h-3 w-3" />
                            {selectedTask.phase}
                          </span>
                          <span className="font-mono-code rounded-[4px] border border-[#D9D2C5] bg-[#F7F5F0] px-2.5 py-0.5 text-[11px] font-medium text-[#4A525D]">
                            {selectedTask.reportSection}
                          </span>
                          <span className="font-mono-code inline-flex items-center gap-1 rounded-[4px] border border-[#D9D2C5] bg-[#FFFDF9] px-2.5 py-0.5 text-[11px] font-medium text-[#4A525D]">
                            <Clock className="h-3 w-3" />
                            Est. {selectedTask.estimatedHours}
                          </span>
                        </div>

                        {/* Detailed Job Description */}
                        <div>
                          <h4 className="font-mono-code text-xs font-bold tracking-wider text-[#5B636E] uppercase">
                            Detailed Job Description
                          </h4>
                          <p className="mt-2 text-sm leading-relaxed text-[#252B33]">
                            {selectedTask.summary}
                          </p>
                        </div>

                        {/* Step-by-step instructions */}
                        <div>
                          <h4 className="font-mono-code flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#1B4DFF] uppercase">
                            <ListChecks className="h-4 w-4" />
                            Step-by-Step What {member.id} Needs to Do
                          </h4>
                          <ol className="mt-2.5 space-y-2">
                            {selectedTask.steps.map((step, idx) => (
                              <li
                                key={idx}
                                className="flex items-start gap-2.5 rounded-[6px] border border-[#EFEAE0] bg-[#F7F5F0]/80 p-3 text-sm leading-relaxed text-[#252B33]"
                              >
                                <span className="font-mono-code mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] bg-[#14191F] text-[11px] font-bold text-[#FFFDF9]">
                                  {idx + 1}
                                </span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>

                        {/* Expected Deliverables / Acceptance Criteria */}
                        <div className="rounded-[8px] border border-[#95D2B5] bg-[#E6F4ED]/70 p-4">
                          <h4 className="font-mono-code flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#1F6E4A] uppercase">
                            <CheckSquare className="h-4 w-4" />
                            Expected Deliverables / Acceptance Criteria
                          </h4>
                          <ul className="mt-2 space-y-1.5 text-sm text-[#143927]">
                            {selectedTask.deliverables.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1F6E4A]" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* YouTube Tutorial Examples */}
                        {selectedTask.videoResources && selectedTask.videoResources.length > 0 && (
                          <div className="rounded-[8px] border border-[#F3A89B] bg-[#FCEBE8]/55 p-4">
                            <h4 className="font-mono-code flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#B42318] uppercase">
                              <PlayCircle className="h-4 w-4" />
                              YouTube Tutorial Examples (Watch Before Starting)
                            </h4>
                            <div className="mt-2.5 space-y-2">
                              {selectedTask.videoResources.map((video, idx) => (
                                <a
                                  key={idx}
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

                        {/* Confirm / Accept Action Row */}
                        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#EFEAE0] pt-4">
                          <button
                            type="button"
                            onClick={handleSpin}
                            className="inline-flex items-center gap-1.5 rounded-[7px] border border-[#14191F] bg-[#FFFDF9] px-4 py-2.5 text-xs font-bold text-[#14191F] hover:bg-[#EFEAE0]"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            Spin Again
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onConfirmAssign(selectedTask.id, member.id);
                              onClose();
                            }}
                            className="inline-flex items-center gap-2 rounded-[7px] border-2 border-[#14191F] bg-[#1F6E4A] px-5 py-2.5 text-sm font-bold text-white shadow-[3px_3px_0px_#14191F] transition-all hover:-translate-y-0.5 hover:bg-[#17573A] active:translate-y-0"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            Assign Task to {member.id}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="placeholder"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="rounded-[10px] border border-dashed border-[#BDB5A6] bg-[#F7F5F0]/60 px-5 py-6 text-center"
                    >
                      <p className="font-display text-base font-semibold text-[#14191F]">
                        {isSpinning
                          ? 'Selecting a random CRISP-DM job from Log Task...'
                          : 'Click SPIN to pick a random job from the Log Task pool'}
                      </p>
                      <p className="mt-1 text-xs text-[#5B636E]">
                        Once the wheel stops, the complete step-by-step job description and
                        expected deliverables will appear right here before you confirm assignment.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
