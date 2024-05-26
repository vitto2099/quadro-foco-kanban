export type ColumnId = 'backlog' | 'in_progress' | 'review' | 'done';

export type Priority = 'low' | 'medium' | 'high' | 'critical';

export interface Task {
  id: string;
  title: string;
  description: string;
  columnId: ColumnId;
  priority: Priority;
  tags: string[];
  estimateMinutes: number;
  focusedMinutes: number;
  createdAt: string;
  updatedAt: string;
}

export interface ColumnConfig {
  id: ColumnId;
  title: string;
  wipLimit: number | null;
}

export interface BoardState {
  version: number;
  tasks: Task[];
  wipLimits: Record<ColumnId, number | null>;
  activeFocusTaskId: string | null;
  theme: 'dark' | 'light';
  lastError: string | null;
}

export interface BoardMetrics {
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  totalFocusedMinutes: number;
  totalEstimatedMinutes: number;
  countByColumn: Record<ColumnId, number>;
  overWipColumns: ColumnId[];
}

export const COLUMNS: ColumnConfig[] = [
  { id: 'backlog', title: 'Backlog', wipLimit: null },
  { id: 'in_progress', title: 'In Progress', wipLimit: 3 },
  { id: 'review', title: 'Code Review', wipLimit: 2 },
  { id: 'done', title: 'Done', wipLimit: null }
];
