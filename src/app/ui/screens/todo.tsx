import { tasks } from "../../logic/todolist";

export default function Todo() {
  const completedTasks = tasks.filter((task) => task.done).length;
  const remainingTasks = tasks.length - completedTasks;
  const progress = Math.round((completedTasks / tasks.length) * 100);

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

        <div className="composer">
          <div className="composer-chip">Today</div>
          <div className="composer-input">Add a new task</div>
          <button type="button" className="composer-button">
            Create
          </button>
        </div>

        <div className="content-grid">
          <section className="tasks-panel">
            <div className="panel-heading">
              <h2>Current list</h2>
              <span>{remainingTasks} left</span>
            </div>

            <div className="task-list">
              {tasks.map((task) => (
                <article key={task.title} className={`task-item${task.done ? " is-done" : ""}`}>
                  <div className="task-check" aria-hidden="true">
                    {task.done ? "o" : ""}
                  </div>
                  <div className="task-copy">
                    <h3>{task.title}</h3>
                    <p>{task.detail}</p>
                  </div>
                  <time>{task.time}</time>
                </article>
              ))}
            </div>
          </section>

          <aside className="side-panel">
            <div className="progress-panel">
              <p className="eyebrow">Progress</p>
              <div className="progress-ring">
                <span>{progress}%</span>
              </div>
              <p className="progress-copy">A light plan with just enough structure to keep momentum.</p>
            </div>

            <div className="notes-panel">
              <div className="panel-heading">
                <h2>Quick notes</h2>
              </div>
              <ul>
                <li>Batch errands after lunch.</li>
                <li>Protect the first two hours for deep work.</li>
                <li>Leave one task unfinished only if it still matters tomorrow.</li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
