import { useEffect, useState } from 'react';
import type { ColumnId, Priority, Task } from '../tipos/board.ts';
import { COLUMNS } from '../tipos/board.ts';

interface TaskModalProps {
  initialTask: Task | null;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    title: string;
    description: string;
    columnId: ColumnId;
    priority: Priority;
    tags: string[];
    estimateMinutes: number;
  }) => void;
}

export function TaskModal({ initialTask, onClose, onSave }: TaskModalProps) {
  const [title, setTitle] = useState(initialTask?.title ?? '');
  const [description, setDescription] = useState(initialTask?.description ?? '');
  const [columnId, setColumnId] = useState<ColumnId>(initialTask?.columnId ?? 'backlog');
  const [priority, setPriority] = useState<Priority>(initialTask?.priority ?? 'medium');
  const [tagsRaw, setTagsRaw] = useState(initialTask?.tags.join(', ') ?? '');
  const [estimateMinutes, setEstimateMinutes] = useState(initialTask?.estimateMinutes ?? 45);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      id: initialTask?.id,
      title,
      description,
      columnId,
      priority,
      tags: tagsRaw
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      estimateMinutes: Number(estimateMinutes) || 30
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <form className="modal-card" onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()}>
        <h2>{initialTask ? 'Edit Task' : 'New Sprint Task'}</h2>

        <label>
          Title
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Implement OAuth PKCE callback"
            required
            autoFocus
          />
        </label>

        <label>
          Description
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Acceptance criteria, edge cases, or links..."
          />
        </label>

        <div className="modal-row">
          {!initialTask && (
            <label>
              Column
              <select value={columnId} onChange={(e) => setColumnId(e.target.value as ColumnId)}>
                {COLUMNS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label>
            Priority
            <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </label>

          <label>
            Estimate (min)
            <input
              type="number"
              min={5}
              max={480}
              step={5}
              value={estimateMinutes}
              onChange={(e) => setEstimateMinutes(Number(e.target.value))}
            />
          </label>
        </div>

        <label>
          Tags (comma separated)
          <input
            type="text"
            value={tagsRaw}
            onChange={(e) => setTagsRaw(e.target.value)}
            placeholder="frontend, api, bugfix"
          />
        </label>

        <div className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            {initialTask ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </form>
    </div>
  );
}
