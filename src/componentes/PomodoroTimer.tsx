import { useEffect, useState } from 'react';
import type { Task } from '../tipos/board.ts';

interface PomodoroTimerProps {
  activeTask: Task | null;
  onCompleteSession: (taskId: string, minutes: number) => void;
  onClearTask: () => void;
}

const DEFAULT_WORK_SECONDS = 25 * 60;

export function PomodoroTimer({ activeTask, onCompleteSession, onClearTask }: PomodoroTimerProps) {
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_WORK_SECONDS);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running || !activeTask) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          onCompleteSession(activeTask.id, 25);
          return DEFAULT_WORK_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [running, activeTask, onCompleteSession]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <section className="pomodoro-bar" aria-label="Focus Timer">
      <div className="pomodoro-info">
        <span className="pomodoro-label">FOCUS SESSION</span>
        <strong>{activeTask ? activeTask.title : 'Select a card to start focusing'}</strong>
      </div>
      <div className="pomodoro-controls">
        <span className="pomodoro-clock">
          {mins}:{secs}
        </span>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!activeTask}
          onClick={() => setRunning((r) => !r)}
        >
          {running ? 'Pause' : 'Start'}
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          disabled={!activeTask}
          onClick={() => {
            setRunning(false);
            setSecondsLeft(DEFAULT_WORK_SECONDS);
          }}
        >
          Reset
        </button>
        {activeTask && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setRunning(false);
              onClearTask();
            }}
          >
            Clear
          </button>
        )}
      </div>
    </section>
  );
}
