import type { CSSProperties, ChangeEvent, FormEvent } from "react";
import type { TaskItem } from "../../logic/todo-types";

type TodoScreenProps = {
  tasks: TaskItem[];
  notes: string[];
  newTaskTitle: string;
  isLoading: boolean;
  isSubmitting: boolean;
  errorMessage: string | null;
  onNewTaskTitleChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onCreateTask: (event: FormEvent<HTMLFormElement>) => void;
  onToggleTask: (task: TaskItem) => void;
  onDeleteTask: (task: TaskItem) => void;
};

export default function TodoScreen({
  tasks,
  notes,
  newTaskTitle,
  isLoading,
  isSubmitting,
  errorMessage,
  onNewTaskTitleChange,
  onCreateTask,
  onToggleTask,
  onDeleteTask,
}: TodoScreenProps) {
  const completedTasks = tasks.filter((task) => task.done).length;
  const remainingTasks = tasks.length - completedTasks;
  const progress = tasks.length === 0 ? 0 : Math.round((completedTasks / tasks.length) * 100);

  return (
    <main className="todo-shell">
      <section className="todo-card">
        <div className="todo-hero">
          <div>
            <p className="eyebrow">Tuesday focus</p>
            <h1>Keep the day small, clear, and finished.</h1>
          </div>
          <div className="hero-badge">
            <span>{String(tasks.length).padStart(2, "0")}</span>
            <p>active tasks</p>
          </div>
        </div>

        <form className="composer" onSubmit={onCreateTask}>
          <div className="composer-chip">Today</div>
          <input
            className="composer-input"
            type="text"
            name="title"
            placeholder="Add a new task"
            value={newTaskTitle}
            onChange={onNewTaskTitleChange}
            disabled={isLoading || isSubmitting}
          />
          <button type="submit" className="composer-button" disabled={isLoading || isSubmitting || !newTaskTitle.trim()}>
            {isSubmitting ? "Saving..." : "Create"}
          </button>
        </form>

        {errorMessage ? <p className="status-banner is-error">{errorMessage}</p> : null}
        {isLoading ? <p className="status-banner">Loading tasks...</p> : null}

        <div className="content-grid">
          <section className="tasks-panel">
            <div className="panel-heading">
              <h2>Current list</h2>
              <span>{remainingTasks} left</span>
            </div>

            {tasks.length === 0 && !isLoading ? (
              <p className="empty-state">No tasks yet. Add one to start shaping the day.</p>
            ) : (
              <div className="task-list">
                {tasks.map((task) => (
                  <article key={task.id} className={`task-item${task.done ? " is-done" : ""}`}>
                    <button
                      type="button"
                      className="task-check"
                      aria-label={task.done ? `Mark ${task.title} as incomplete` : `Mark ${task.title} as complete`}
                      onClick={() => onToggleTask(task)}
                      disabled={isLoading || isSubmitting}
                    >
                      {task.done ? "o" : ""}
                    </button>
                    <div className="task-copy">
                      <h3>{task.title}</h3>
                      <p>{task.detail}</p>
                    </div>
                    <time>{task.timeLabel}</time>
                    <button
                      type="button"
                      className="task-delete"
                      aria-label={`Delete ${task.title}`}
                      onClick={() => onDeleteTask(task)}
                      disabled={isLoading || isSubmitting}
                    >
                      Remove
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>

          <aside className="side-panel">
            <div className="progress-panel">
              <p className="eyebrow">Progress</p>
              <div className="progress-ring" style={{ "--progress": `${progress}%` } as CSSProperties}>
                <span>{progress}%</span>
              </div>
              <p className="progress-copy">A light plan with just enough structure to keep momentum.</p>
            </div>

            <div className="notes-panel">
              <div className="panel-heading">
                <h2>Quick notes</h2>
              </div>
              <ul>
                {notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
