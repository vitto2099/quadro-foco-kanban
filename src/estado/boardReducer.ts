import type { BoardMetrics, BoardState, ColumnId, Priority, Task } from '../tipos/board.ts';

export type BoardAction =
  | {
      type: 'ADD_TASK';
      payload: {
        id: string;
        title: string;
        description: string;
        columnId: ColumnId;
        priority: Priority;
        tags: string[];
        estimateMinutes: number;
        now?: string;
      };
    }
  | {
      type: 'UPDATE_TASK';
      payload: {
        id: string;
        title: string;
        description: string;
        priority: Priority;
        tags: string[];
        estimateMinutes: number;
        now?: string;
      };
    }
  | {
      type: 'MOVE_TASK';
      payload: {
        id: string;
        targetColumn: ColumnId;
        force?: boolean;
        now?: string;
      };
    }
  | { type: 'DELETE_TASK'; payload: { id: string } }
  | { type: 'SET_FOCUS_TASK'; payload: { id: string | null } }
  | { type: 'LOG_FOCUS_MINUTES'; payload: { id: string; minutes: number; now?: string } }
  | { type: 'TOGGLE_THEME' }
  | { type: 'CLEAR_ERROR' }
  | { type: 'IMPORT_BOARD'; payload: BoardState };

export const DEFAULT_WIP_LIMITS: Record<ColumnId, number | null> = {
  backlog: null,
  in_progress: 3,
  review: 2,
  done: null
};

export function createInitialState(seedTasks: Task[] = []): BoardState {
  return {
    version: 1,
    tasks: seedTasks,
    wipLimits: { ...DEFAULT_WIP_LIMITS },
    activeFocusTaskId: null,
    theme: 'dark',
    lastError: null
  };
}

export function boardReducer(state: BoardState, action: BoardAction): BoardState {
  switch (action.type) {
    case 'ADD_TASK': {
      const { id, title, description, columnId, priority, tags, estimateMinutes, now } = action.payload;
      const trimmed = title.trim();
      if (!trimmed) {
        return { ...state, lastError: 'Task title cannot be empty.' };
      }

      const limit = state.wipLimits[columnId];
      const currentCount = state.tasks.filter((t) => t.columnId === columnId).length;
      if (limit !== null && currentCount >= limit) {
        return {
          ...state,
          lastError: `WIP limit (${limit}) reached for "${columnId}". Complete or move an item first.`
        };
      }

      const timestamp = now ?? new Date().toISOString();
      const newTask: Task = {
        id,
        title: trimmed,
        description: description.trim(),
        columnId,
        priority,
        tags: tags.map((tag) => tag.trim().toLowerCase()).filter(Boolean),
        estimateMinutes: Math.max(5, Math.round(estimateMinutes)),
        focusedMinutes: 0,
        createdAt: timestamp,
        updatedAt: timestamp
      };

      return {
        ...state,
        tasks: [newTask, ...state.tasks],
        lastError: null
      };
    }

    case 'UPDATE_TASK': {
      const { id, title, description, priority, tags, estimateMinutes, now } = action.payload;
      const trimmed = title.trim();
      if (!trimmed) {
        return { ...state, lastError: 'Task title cannot be empty.' };
      }
      const timestamp = now ?? new Date().toISOString();
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === id
            ? {
                ...task,
                title: trimmed,
                description: description.trim(),
                priority,
                tags: tags.map((tag) => tag.trim().toLowerCase()).filter(Boolean),
                estimateMinutes: Math.max(5, Math.round(estimateMinutes)),
                updatedAt: timestamp
              }
            : task
        ),
        lastError: null
      };
    }

    case 'MOVE_TASK': {
      const { id, targetColumn, force, now } = action.payload;
      const existing = state.tasks.find((t) => t.id === id);
      if (!existing || existing.columnId === targetColumn) {
        return { ...state, lastError: null };
      }

      const limit = state.wipLimits[targetColumn];
      const targetCount = state.tasks.filter((t) => t.columnId === targetColumn).length;
      if (!force && limit !== null && targetCount >= limit) {
        return {
          ...state,
          lastError: `Cannot move "${existing.title}" to "${targetColumn}": WIP limit (${limit}) reached.`
        };
      }

      const timestamp = now ?? new Date().toISOString();
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === id ? { ...t, columnId: targetColumn, updatedAt: timestamp } : t
        ),
        activeFocusTaskId: targetColumn === 'done' && state.activeFocusTaskId === id ? null : state.activeFocusTaskId,
        lastError: null
      };
    }

    case 'DELETE_TASK': {
      const { id } = action.payload;
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== id),
        activeFocusTaskId: state.activeFocusTaskId === id ? null : state.activeFocusTaskId,
        lastError: null
      };
    }

    case 'SET_FOCUS_TASK':
      return { ...state, activeFocusTaskId: action.payload.id, lastError: null };

    case 'LOG_FOCUS_MINUTES': {
      const { id, minutes, now } = action.payload;
      if (minutes <= 0) return state;
      const timestamp = now ?? new Date().toISOString();
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === id
            ? { ...t, focusedMinutes: t.focusedMinutes + Math.round(minutes), updatedAt: timestamp }
            : t
        )
      };
    }

    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' };

    case 'CLEAR_ERROR':
      return { ...state, lastError: null };

    case 'IMPORT_BOARD':
      return { ...action.payload, lastError: null };

    default:
      return state;
  }
}

export function filterTasks(tasks: Task[], query: string, priority: Priority | 'all'): Task[] {
  const normalized = query.trim().toLowerCase();
  return tasks.filter((task) => {
    const matchesPriority = priority === 'all' || task.priority === priority;
    if (!matchesPriority) return false;
    if (!normalized) return true;
    return (
      task.title.toLowerCase().includes(normalized) ||
      task.description.toLowerCase().includes(normalized) ||
      task.tags.some((tag) => tag.includes(normalized))
    );
  });
}

export function calculateMetrics(state: BoardState): BoardMetrics {
  const countByColumn: Record<ColumnId, number> = {
    backlog: 0,
    in_progress: 0,
    review: 0,
    done: 0
  };

  let totalFocusedMinutes = 0;
  let totalEstimatedMinutes = 0;

  for (const task of state.tasks) {
    countByColumn[task.columnId] += 1;
    totalFocusedMinutes += task.focusedMinutes;
    totalEstimatedMinutes += task.estimateMinutes;
  }

  const totalTasks = state.tasks.length;
  const completedTasks = countByColumn.done;
  const completionRate = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const overWipColumns = (Object.keys(countByColumn) as ColumnId[]).filter((col) => {
    const limit = state.wipLimits[col];
    return limit !== null && countByColumn[col] > limit;
  });

  return {
    totalTasks,
    completedTasks,
    completionRate,
    totalFocusedMinutes,
    totalEstimatedMinutes,
    countByColumn,
    overWipColumns
  };
}

export function validateImportedBoard(raw: unknown): BoardState | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<BoardState>;
  if (!Array.isArray(candidate.tasks)) return null;

  const validColumns = new Set<ColumnId>(['backlog', 'in_progress', 'review', 'done']);
  const validPriorities = new Set<Priority>(['low', 'medium', 'high', 'critical']);

  for (const task of candidate.tasks) {
    if (!task || typeof task !== 'object') return null;
    if (typeof task.id !== 'string' || typeof task.title !== 'string') return null;
    if (!validColumns.has(task.columnId)) return null;
    if (!validPriorities.has(task.priority)) return null;
  }

  return {
    version: 1,
    tasks: candidate.tasks,
    wipLimits: candidate.wipLimits ?? { ...DEFAULT_WIP_LIMITS },
    activeFocusTaskId: null,
    theme: candidate.theme === 'light' ? 'light' : 'dark',
    lastError: null
  };
}
