import type { ColumnId, Task } from '../tipos/board.ts';
import { COLUMNS } from '../tipos/board.ts';

interface TaskCardProps {
  task: Task;
  isFocused: boolean;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onMove: (id: string, target: ColumnId) => void;
  onSelectFocus: (id: string) => void;
}

export function TaskCard({
  task,
  isFocused,
  onEdit,
  onDelete,
  onMove,
  onSelectFocus
}: TaskCardProps) {
  const currentIdx = COLUMNS.findIndex((c) => c.id === task.columnId);
  const prevColumn = currentIdx > 0 ? COLUMNS[currentIdx - 1].id : null;
  const nextColumn = currentIdx < COLUMNS.length - 1 ? COLUMNS[currentIdx + 1].id : null;

  return (
    <article
      className={`task-card priority-${task.priority} ${isFocused ? 'is-focused' : ''}`}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', task.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
    >
      <div className="task-card-header">
        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
        <span className="task-time">
          {task.focusedMinutes}m / {task.estimateMinutes}m
        </span>
      </div>

      <h3 className="task-title">{task.title}</h3>
      {task.description && <p className="task-desc">{task.description}</p>}

      {task.tags.length > 0 && (
        <div className="task-tags">
          {task.tags.map((tag) => (
            <span key={tag} className="tag-chip">
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="task-actions">
        <div className="task-move-group">
          {prevColumn && (
            <button
              type="button"
              className="btn-icon"
              title={`Move back to ${prevColumn}`}
              onClick={() => onMove(task.id, prevColumn)}
            >
              ←
            </button>
          )}
          {nextColumn && (
            <button
              type="button"
              className="btn-icon"
              title={`Move forward to ${nextColumn}`}
              onClick={() => onMove(task.id, nextColumn)}
            >
              →
            </button>
          )}
        </div>
        <div className="task-util-group">
          {task.columnId !== 'done' && (
            <button
              type="button"
              className="btn-link"
              onClick={() => onSelectFocus(task.id)}
            >
              {isFocused ? 'Focusing' : 'Focus'}
            </button>
          )}
          <button type="button" className="btn-link" onClick={() => onEdit(task)}>
            Edit
          </button>
          <button
            type="button"
            className="btn-link danger"
            onClick={() => onDelete(task.id)}
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}
