export type TaskItem = {
  id: string;
  title: string;
  detail: string;
  timeLabel: string;
  done: boolean;
};

// The list starts empty on purpose so the UI behaves like a disconnected shell.
export const initialTasks: TaskItem[] = [];

export const quickNotes = [
  "Keep the list short enough to finish before dinner.",
  "Batch admin work into one focused block.",
  "If a task grows, split it instead of carrying it loosely.",
];

