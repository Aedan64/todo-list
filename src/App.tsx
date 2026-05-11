import { FormEvent, useEffect, useState, type CSSProperties } from "react";
import { quickNotes, type TaskItem } from "./data";
import { getSupabaseClient } from "./supabase-client";

function createTask(title: string): TaskItem {
  return {
    id: crypto.randomUUID(),
    title,
    detail: "Ready for more detail once a real backend exists.",
    timeLabel: "Today",
    done: false,
  };
}

function parseDate(timeLabel: string) {
  const parsed = new Date(timeLabel);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}


type DraftTask = {
  title: string;
  detail: string;
};

type TodoRow = {
  id: string | number;
  title: string;
  detail: string | null;
  done: boolean | null;
  timeLabel: string | null;
};

function mapTodoRow(row: TodoRow): TaskItem {
  return {
    id: String(row.id),
    title: row.title,
    detail: row.detail ?? "",
    done: row.done ?? false,
    timeLabel: row.timeLabel ?? "Today",
  };
}

function getTaskTimeText(timeLabel: string) {
  const parsed = parseDate(timeLabel);
  return parsed ? parsed.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : timeLabel;
}

export default function App() {
  const { client: supabase, error: supabaseConfigError } = getSupabaseClient();
  // Task data lives in Supabase, while the form state stays local in React.
  const [draftTask, setDraftTask] = useState<DraftTask>({ title: "", detail: "" });
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [isLoading, setIsLoading] = useState(!supabaseConfigError);
  const [errorMessage, setErrorMessage] = useState<string | null>(supabaseConfigError);

  async function fetchTasks() {
    if (!supabase) {
      return;
    }

    setErrorMessage(null);

    const { error, data } = await supabase.from("todo").select("*").order("id", { ascending: true });

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setTasks((data ?? []).map((row) => mapTodoRow(row as TodoRow)));
  }

  useEffect(() => {
    if (!supabase) {
      return;
    }

    async function loadTasks() {
      try {
        await fetchTasks();
      } finally {
        setIsLoading(false);
      }
    }

    void loadTasks();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!supabase) {
      return;
    }

    const title = draftTask.title.trim();
    const detail = draftTask.detail.trim();

    if (!title) {
      return;
    }

    setErrorMessage(null);

    const optimisticTask = createTask(title);
    optimisticTask.detail = detail || optimisticTask.detail;
    setTasks((currentTasks) => [optimisticTask, ...currentTasks]);

    const { error, data } = await supabase
      .from("todo")
      .insert({
        title,
        detail,
        done: false,
        timeLabel: "Today",
      })
      .select()
      .single();

    if (error) {
      setTasks((currentTasks) => currentTasks.filter((task) => task.id !== optimisticTask.id));
      setErrorMessage(error.message);
      return;
    }

    if (data) {
      const createdTask = mapTodoRow(data as TodoRow);
      setTasks((currentTasks) => [createdTask, ...currentTasks.filter((task) => task.id !== optimisticTask.id)]);
    }

    setDraftTask({ title: "", detail: "" });
  }



  async function handleToggleTask(taskId: string) {
    if (!supabase) {
      return;
    }

    const currentTask = tasks.find((task) => task.id === taskId);

    if (!currentTask) {
      return;
    }

    const nextDoneValue = !currentTask.done;
    setTasks((currentTasks) =>
      currentTasks.map((task) => (task.id === taskId ? { ...task, done: nextDoneValue } : task)),
    );

    const { error } = await supabase.from("todo").update({ done: nextDoneValue }).eq("id", taskId);

    if (error) {
      setTasks((currentTasks) =>
        currentTasks.map((task) => (task.id === taskId ? { ...task, done: currentTask.done } : task)),
      );
      setErrorMessage(error.message);
    }
  }

  async function handleDeleteTask(taskId: string) {
    if (!supabase) {
      return;
    }

    const previousTasks = tasks;
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId));

    const { error } = await supabase.from("todo").delete().eq("id", taskId);

    if (error) {
      setTasks(previousTasks);
      setErrorMessage(error.message);
    }
  }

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

        <form className="composer" onSubmit={handleSubmit}>
          <div className="composer-chip">Today</div>
          <input
            className="composer-input"
            type="text"
            name="title"
            placeholder="Add a new task"
            value={draftTask.title}
            onChange={(event) => setDraftTask((current) => ({ ...current, title: event.target.value }))}
          />
          <input
            className="composer-input"
            type="text"
            name="description"
            placeholder="Add a description"
            value={draftTask.detail}
            onChange={(event) => setDraftTask((current) => ({ ...current, detail: event.target.value }))}
          />
          <button type="submit" className="composer-button" disabled={!draftTask.title.trim()}>
            Create
          </button>
        </form>

        {errorMessage ? <p className="empty-state">{errorMessage}</p> : null}
        {isLoading ? <p className="empty-state">Loading tasks...</p> : null}

        <div className="content-grid">
          <section className="tasks-panel">
            <div className="panel-heading">
              <h2>Current list</h2>
              <span>{remainingTasks} left</span>
            </div>

            {tasks.length === 0 && !isLoading ? (
              <p className="empty-state">No tasks yet. Create the first record in Supabase from this screen.</p>
            ) : (
              <div className="task-list">
                {tasks.map((task) => (
                  <article key={task.id} className={`task-item${task.done ? " is-done" : ""}`}>
                    <button
                      type="button"
                      className="task-check"
                      aria-label={task.done ? `Mark ${task.title} as incomplete` : `Mark ${task.title} as complete`}
                      onClick={() => handleToggleTask(task.id)}
                    >
                      {task.done ? "o" : ""}
                    </button>
                    <div className="task-copy">
                      <h3>{task.title}</h3>
                      <p>{task.detail}</p>
                    </div>
                    <time dateTime={parseDate(task.timeLabel)?.toISOString()}>
                      {getTaskTimeText(task.timeLabel)}
                    </time>
                    <button
                      type="button"
                      className="task-delete"
                      aria-label={`Delete ${task.title}`}
                      onClick={() => handleDeleteTask(task.id)}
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
                {quickNotes.map((note) => (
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
