import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  boardReducer,
  calculateMetrics,
  createInitialState,
  filterTasks,
  validateImportedBoard
} from '../src/estado/boardReducer.ts';

describe('Chronos Kanban boardReducer', () => {
  it('creates tasks and calculates sprint metrics accurately', () => {
    let state = createInitialState([]);
    state = boardReducer(state, {
      type: 'ADD_TASK',
      payload: {
        id: 't1',
        title: 'Build auth flow',
        description: 'OAuth2 PKCE login',
        columnId: 'backlog',
        priority: 'high',
        tags: ['Security', 'Auth'],
        estimateMinutes: 60,
        now: '2024-06-01T10:00:00.000Z'
      }
    });
    state = boardReducer(state, {
      type: 'ADD_TASK',
      payload: {
        id: 't2',
        title: 'Write unit tests',
        description: 'Cover reducer transitions',
        columnId: 'done',
        priority: 'medium',
        tags: ['qa'],
        estimateMinutes: 30,
        now: '2024-06-02T10:00:00.000Z'
      }
    });

    const metrics = calculateMetrics(state);
    assert.equal(metrics.totalTasks, 2);
    assert.equal(metrics.completedTasks, 1);
    assert.equal(metrics.completionRate, 50);
    assert.equal(metrics.totalEstimatedMinutes, 90);
    assert.deepEqual(state.tasks[1].tags, ['security', 'auth']);
  });

  it('enforces WIP limits when adding or moving tasks', () => {
    let state = createInitialState([]);
    for (let i = 1; i <= 2; i++) {
      state = boardReducer(state, {
        type: 'ADD_TASK',
        payload: {
          id: `rev-${i}`,
          title: `Review PR #${i}`,
          description: '',
          columnId: 'review',
          priority: 'medium',
          tags: [],
          estimateMinutes: 20
        }
      });
    }
    assert.equal(state.lastError, null);

    // 3rd item into review should be blocked (WIP limit = 2)
    state = boardReducer(state, {
      type: 'ADD_TASK',
      payload: {
        id: 'rev-3',
        title: 'Review PR #3',
        description: '',
        columnId: 'review',
        priority: 'high',
        tags: [],
        estimateMinutes: 20
      }
    });
    assert.match(state.lastError ?? '', /WIP limit \(2\) reached/);
    assert.equal(state.tasks.length, 2);
  });

  it('logs focus minutes and clears active focus when moved to done', () => {
    let state = createInitialState([]);
    state = boardReducer(state, {
      type: 'ADD_TASK',
      payload: {
        id: 'f1',
        title: 'Optimize Vite bundle',
        description: '',
        columnId: 'in_progress',
        priority: 'high',
        tags: ['perf'],
        estimateMinutes: 50
      }
    });
    state = boardReducer(state, { type: 'SET_FOCUS_TASK', payload: { id: 'f1' } });
    state = boardReducer(state, { type: 'LOG_FOCUS_MINUTES', payload: { id: 'f1', minutes: 25 } });
    assert.equal(state.tasks[0].focusedMinutes, 25);

    state = boardReducer(state, {
      type: 'MOVE_TASK',
      payload: { id: 'f1', targetColumn: 'done' }
    });
    assert.equal(state.activeFocusTaskId, null);
    assert.equal(state.tasks[0].columnId, 'done');
  });

  it('filters tasks by search query and priority', () => {
    let state = createInitialState([]);
    state = boardReducer(state, {
      type: 'ADD_TASK',
      payload: {
        id: 'a1',
        title: 'Refactor API client',
        description: 'Retry transient errors',
        columnId: 'backlog',
        priority: 'critical',
        tags: ['network'],
        estimateMinutes: 40
      }
    });
    state = boardReducer(state, {
      type: 'ADD_TASK',
      payload: {
        id: 'a2',
        title: 'Update docs',
        description: 'Add screenshots',
        columnId: 'backlog',
        priority: 'low',
        tags: ['docs'],
        estimateMinutes: 15
      }
    });

    assert.equal(filterTasks(state.tasks, 'network', 'all').length, 1);
    assert.equal(filterTasks(state.tasks, '', 'critical').length, 1);
    assert.equal(filterTasks(state.tasks, 'docs', 'critical').length, 0);
  });

  it('validates imported JSON board snapshots safely', () => {
    assert.equal(validateImportedBoard(null), null);
    assert.equal(validateImportedBoard({ tasks: [{ id: 123 }] }), null);

    const valid = validateImportedBoard({
      version: 1,
      theme: 'light',
      tasks: [
        {
          id: 'x1',
          title: 'Imported task',
          description: '',
          columnId: 'backlog',
          priority: 'medium',
          tags: [],
          estimateMinutes: 30,
          focusedMinutes: 0,
          createdAt: '2024-08-01T00:00:00.000Z',
          updatedAt: '2024-08-01T00:00:00.000Z'
        }
      ]
    });
    assert.ok(valid);
    assert.equal(valid.tasks.length, 1);
    assert.equal(valid.theme, 'light');
  });
});
