"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  createInMemoryTodoRepository,
  getInitialTodoScreenData,
  type TodoRepository,
} from "../../logic/todolist";
import type { TaskItem } from "../../logic/todo-types";
import TodoScreen from "./todo-screen";

const repository: TodoRepository = createInMemoryTodoRepository();

export default function Todo() {
  const initialData = getInitialTodoScreenData();
  const [tasks, setTasks] = useState<TaskItem[]>(initialData.tasks);
  const [notes] = useState(initialData.notes);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadTasks() {
      try {
        const loadedTasks = await repository.listTasks();

        if (isMounted) {
          setTasks(loadedTasks);
          setErrorMessage(null);
        }
      } catch {
        if (isMounted) {
          setErrorMessage("Could not load tasks.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadTasks();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleCreateTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const title = newTaskTitle.trim();

    if (!title) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const createdTask = await repository.createTask({
        title,
        detail: "Ready for more detail once the backend shape is finalized.",
        timeLabel: "Today",
      });

      setTasks((currentTasks) => [createdTask, ...currentTasks]);
      setNewTaskTitle("");
    } catch {
      setErrorMessage("Could not create the task.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleToggleTask(task: TaskItem) {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const updatedTask = await repository.updateTask(task.id, { done: !task.done });
      setTasks((currentTasks) =>
        currentTasks.map((currentTask) => (currentTask.id === updatedTask.id ? updatedTask : currentTask)),
      );
    } catch {
      setErrorMessage("Could not update the task.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteTask(task: TaskItem) {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await repository.deleteTask(task.id);
      setTasks((currentTasks) => currentTasks.filter((currentTask) => currentTask.id !== task.id));
    } catch {
      setErrorMessage("Could not delete the task.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <TodoScreen
      tasks={tasks}
      notes={notes}
      newTaskTitle={newTaskTitle}
      isLoading={isLoading}
      isSubmitting={isSubmitting}
      errorMessage={errorMessage}
      onNewTaskTitleChange={(event) => setNewTaskTitle(event.target.value)}
      onCreateTask={handleCreateTask}
      onToggleTask={handleToggleTask}
      onDeleteTask={handleDeleteTask}
    />
  );
}
