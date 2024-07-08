import type { BoardState, Task } from '../tipos/board.ts';
import { createInitialState, validateImportedBoard } from './boardReducer.ts';

const STORAGE_KEY = 'chronos_kanban_state_v1';

export const SEED_TASKS: Task[] = [
  {
    id: 'task-101',
    title: 'Design sprint metrics header bar',
    description: 'Show completion rate, active WIP counters, and cumulative Pomodoro focus time.',
    columnId: 'done',
    priority: 'medium',
    tags: ['ui', 'analytics'],
    estimateMinutes: 60,
    focusedMinutes: 50,
    createdAt: '2024-06-12T10:00:00.000Z',
    updatedAt: '2024-06-14T15:30:00.000Z'
  },
  {
    id: 'task-102',
    title: 'Enforce WIP limits on column drop',
    description: 'Block card drops into In Progress or Review when the column reaches capacity.',
    columnId: 'review',
    priority: 'high',
    tags: ['kanban', 'core'],
    estimateMinutes: 90,
    focusedMinutes: 75,
    createdAt: '2024-07-03T13:15:00.000Z',
    updatedAt: '2024-07-05T18:20:00.000Z'
  },
  {
    id: 'task-103',
    title: 'Add keyboard navigation shortcuts',
    description: 'Support N to create task, / to focus search, and Escape to dismiss modals.',
    columnId: 'in_progress',
    priority: 'medium',
    tags: ['dx', 'a11y'],
    estimateMinutes: 45,
    focusedMinutes: 25,
    createdAt: '2024-08-19T09:40:00.000Z',
    updatedAt: '2024-08-20T11:10:00.000Z'
  },
  {
    id: 'task-104',
    title: 'Implement JSON workspace backup & restore',
    description: 'Allow users to export their board state and validate imported snapshots safely.',
    columnId: 'backlog',
    priority: 'critical',
    tags: ['storage', 'reliability'],
    estimateMinutes: 60,
    focusedMinutes: 0,
    createdAt: '2024-09-08T16:00:00.000Z',
    updatedAt: '2024-09-08T16:00:00.000Z'
  }
];

export function loadBoardState(): BoardState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState(SEED_TASKS);
    const parsed = JSON.parse(raw);
    return validateImportedBoard(parsed) ?? createInitialState(SEED_TASKS);
  } catch {
    return createInitialState(SEED_TASKS);
  }
}

export function saveBoardState(state: BoardState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in private browsing contexts
  }
}
