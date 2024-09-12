import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { PomodoroTimer } from './componentes/PomodoroTimer.tsx';
import { TaskCard } from './componentes/TaskCard.tsx';
import { TaskModal } from './componentes/TaskModal.tsx';
import {
  boardReducer,
  calculateMetrics,
  filterTasks,
  validateImportedBoard
} from './estado/boardReducer.ts';
import { loadBoardState, saveBoardState } from './estado/storage.ts';
import type { ColumnId, Priority, Task } from './tipos/board.ts';
import { COLUMNS } from './tipos/board.ts';

export function App() {
  const [state, dispatch] = useReducer(boardReducer, undefined, loadBoardState);
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<ColumnId | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    saveBoardState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  useEffect(() => {
    const handleShortcuts = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setEditingTask(null);
        setModalOpen(true);
      } else if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleShortcuts);
    return () => window.removeEventListener('keydown', handleShortcuts);
  }, []);

  const visibleTasks = useMemo(
    () => filterTasks(state.tasks, search, priorityFilter),
    [state.tasks, search, priorityFilter]
  );

  const metrics = useMemo(() => calculateMetrics(state), [state]);
  const activeFocusTask = state.tasks.find((t) => t.id === state.activeFocusTaskId) ?? null;

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chronos-kanban-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const validated = validateImportedBoard(JSON.parse(text));
      if (!validated) {
        alert('Invalid Chronos Kanban backup file.');
        return;
      }
      dispatch({ type: 'IMPORT_BOARD', payload: validated });
    } catch {
      alert('Could not parse JSON backup file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>Quadro Foco Kanban</h1>
          <p className="subtitle">Gestão de sprints com limites de WIP e sessões de foco Pomodoro</p>
        </div>

        <div className="topbar-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditingTask(null);
              setModalOpen(true);
            }}
          >
            + New Task <kbd>N</kbd>
          </button>
          <button type="button" className="btn btn-ghost" onClick={handleExport}>
            Export JSON
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => fileInputRef.current?.click()}
          >
            Import
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            hidden
            onChange={handleImportFile}
          />
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
          >
            {state.theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>
      </header>

      <section className="metrics-strip" aria-label="Sprint Metrics">
        <div className="metric-box">
          <span>Completion</span>
          <strong>
            {metrics.completionRate}% ({metrics.completedTasks}/{metrics.totalTasks})
          </strong>
        </div>
        <div className="metric-box">
          <span>Focused Time</span>
          <strong>{metrics.totalFocusedMinutes} min</strong>
        </div>
        <div className="metric-box">
          <span>Sprint Estimate</span>
          <strong>{metrics.totalEstimatedMinutes} min</strong>
        </div>
        <div className="metric-box">
          <span>Active WIP</span>
          <strong>
            {metrics.countByColumn.in_progress}/{state.wipLimits.in_progress ?? '∞'}
          </strong>
        </div>
      </section>

      <PomodoroTimer
        activeTask={activeFocusTask}
        onCompleteSession={(id, minutes) =>
          dispatch({ type: 'LOG_FOCUS_MINUTES', payload: { id, minutes } })
        }
        onClearTask={() => dispatch({ type: 'SET_FOCUS_TASK', payload: { id: null } })}
      />

      <section className="filter-bar">
        <input
          ref={searchInputRef}
          type="search"
          placeholder="Filter by title, description, or #tag (press /)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          aria-label="Filter by priority"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value as Priority | 'all')}
        >
          <option value="all">All priorities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </section>

      {state.lastError && (
        <div className="alert-banner" role="alert">
          <span>{state.lastError}</span>
          <button type="button" onClick={() => dispatch({ type: 'CLEAR_ERROR' })}>
            Dismiss
          </button>
        </div>
      )}

      <main className="board-grid">
        {COLUMNS.map((col) => {
          const columnTasks = visibleTasks.filter((t) => t.columnId === col.id);
          const totalInColumn = metrics.countByColumn[col.id];
          const limit = state.wipLimits[col.id];
          const atCapacity = limit !== null && totalInColumn >= limit;

          return (
            <section
              key={col.id}
              className={`board-column ${dragOverColumn === col.id ? 'drag-over' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverColumn(col.id);
              }}
              onDragLeave={() => setDragOverColumn(null)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverColumn(null);
                const taskId = e.dataTransfer.getData('text/plain');
                if (taskId) {
                  dispatch({
                    type: 'MOVE_TASK',
                    payload: { id: taskId, targetColumn: col.id }
                  });
                }
              }}
            >
              <header className="column-header">
                <h2>{col.title}</h2>
                <span className={`wip-pill ${atCapacity ? 'at-limit' : ''}`}>
                  {totalInColumn}
                  {limit !== null ? ` / ${limit}` : ''}
                </span>
              </header>

              <div className="column-cards">
                {columnTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    isFocused={state.activeFocusTaskId === task.id}
                    onEdit={(t) => {
                      setEditingTask(t);
                      setModalOpen(true);
                    }}
                    onDelete={(id) => dispatch({ type: 'DELETE_TASK', payload: { id } })}
                    onMove={(id, targetColumn) =>
                      dispatch({ type: 'MOVE_TASK', payload: { id, targetColumn } })
                    }
                    onSelectFocus={(id) => dispatch({ type: 'SET_FOCUS_TASK', payload: { id } })}
                  />
                ))}
                {columnTasks.length === 0 && <p className="empty-col">No matching tasks</p>}
              </div>
            </section>
          );
        })}
      </main>

      {modalOpen && (
        <TaskModal
          initialTask={editingTask}
          onClose={() => setModalOpen(false)}
          onSave={(data) => {
            if (data.id) {
              dispatch({
                type: 'UPDATE_TASK',
                payload: {
                  id: data.id,
                  title: data.title,
                  description: data.description,
                  priority: data.priority,
                  tags: data.tags,
                  estimateMinutes: data.estimateMinutes
                }
              });
            } else {
              dispatch({
                type: 'ADD_TASK',
                payload: {
                  id: `task-${crypto.randomUUID().slice(0, 8)}`,
                  title: data.title,
                  description: data.description,
                  columnId: data.columnId,
                  priority: data.priority,
                  tags: data.tags,
                  estimateMinutes: data.estimateMinutes
                }
              });
            }
            setModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
