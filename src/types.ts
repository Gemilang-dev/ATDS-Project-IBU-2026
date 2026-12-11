export type WeekId = 'DEC9' | 'W2' | 'W3' | 'W4' | 'W5';
export type NavTab = 'overview' | WeekId;
export type MemberId = 'S1' | 'S2' | 'S3' | 'S4';
export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'High' | 'Medium' | 'Low';

export interface TeamMember {
  id: MemberId;
  name: string;
  role: string;
  initials: string;
  accentHex: string;
  softBgHex: string;
  borderHex: string;
}

export interface VideoResource {
  title: string;
  channel: string;
  url: string;
  note: string;
}

export interface Task {
  id: string;
  weekId: WeekId;
  title: string;
  shortLabel: string;
  priority: TaskPriority;
  phase: string;
  reportSection: string;
  estimatedHours: string;
  summary: string;
  steps: string[];
  deliverables: string[];
  videoResources?: VideoResource[];
  assignee: MemberId | null;
  status: TaskStatus;
}

export interface WeekConfig {
  id: WeekId;
  label: string;
  dateRange: string;
  milestoneTag: string;
  title: string;
  crispPhase: string;
  objective: string;
  deliverableSummary: string;
  accentColor: string;
}
