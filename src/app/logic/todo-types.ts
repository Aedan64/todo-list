export type TaskItem = {
  id: string;
  title: string;
  detail: string;
  done: boolean;
  timeLabel: string;
  createdAt?: string;
  updatedAt?: string;
};

export type CreateTaskInput = {
  title: string;
  detail: string;
  timeLabel: string;
};

export type UpdateTaskInput = {
  title?: string;
  detail?: string;
  done?: boolean;
  timeLabel?: string;
};

export type TodoScreenData = {
  tasks: TaskItem[];
  notes: string[];
};

export type TodoApiTaskDto = {
  id: string;
  title: string;
  detail?: string | null;
  done: boolean;
  timeLabel?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};
