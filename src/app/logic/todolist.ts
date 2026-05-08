import type {
  CreateTaskInput,
  TaskItem,
  TodoApiTaskDto,
  TodoScreenData,
  UpdateTaskInput,
} from "./todo-types";

export interface TodoRepository {
  listTasks(): Promise<TaskItem[]>;
  createTask(input: CreateTaskInput): Promise<TaskItem>;
  updateTask(id: string, input: UpdateTaskInput): Promise<TaskItem>;
  deleteTask(id: string): Promise<void>;
}

export const defaultNotes = [
  "Batch errands after lunch.",
  "Protect the first two hours for deep work.",
  "Leave one task unfinished only if it still matters tomorrow.",
];

const initialTasks: TaskItem[] = [
  {
    id: "1",
    title: "Ship the design review summary",
    detail: "Condense open comments into one decision note for the team.",
    done: true,
    timeLabel: "08:30",
  },
  {
    id: "2",
    title: "Refine onboarding checklist",
    detail: "Trim the list to the first-day essentials for new hires.",
    done: false,
    timeLabel: "10:00",
  },
  {
    id: "3",
    title: "Prep Thursday grocery run",
    detail: "Group pantry items and produce so the trip stays under 20 minutes.",
    done: false,
    timeLabel: "17:30",
  },
];

function cloneTask(task: TaskItem): TaskItem {
  return { ...task };
}

function mapTaskDto(dto: TodoApiTaskDto): TaskItem {
  const task: TaskItem = {
    id: dto.id,
    title: dto.title,
    detail: dto.detail ?? "",
    done: dto.done,
    timeLabel: dto.timeLabel ?? "",
  };

  if (dto.createdAt) {
    task.createdAt = dto.createdAt;
  }

  if (dto.updatedAt) {
    task.updatedAt = dto.updatedAt;
  }

  return task;
}

async function parseJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return (await response.json()) as T;
}

export function createInMemoryTodoRepository(seedTasks: TaskItem[] = initialTasks): TodoRepository {
  let tasks = seedTasks.map(cloneTask);

  return {
    async listTasks() {
      return tasks.map(cloneTask);
    },
    async createTask(input) {
      const createdTask: TaskItem = {
        id: crypto.randomUUID(),
        title: input.title,
        detail: input.detail,
        done: false,
        timeLabel: input.timeLabel,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      tasks = [createdTask, ...tasks];
      return cloneTask(createdTask);
    },
    async updateTask(id, input) {
      const existingTask = tasks.find((task) => task.id === id);

      if (!existingTask) {
        throw new Error("Task not found");
      }

      const updatedTask: TaskItem = {
        ...existingTask,
        ...input,
        updatedAt: new Date().toISOString(),
      };

      tasks = tasks.map((task) => (task.id === id ? updatedTask : task));
      return cloneTask(updatedTask);
    },
    async deleteTask(id) {
      tasks = tasks.filter((task) => task.id !== id);
    },
  };
}

export function createHttpTodoRepository(baseUrl = "/api/tasks"): TodoRepository {
  return {
    async listTasks() {
      const data = await parseJson<TodoApiTaskDto[]>(await fetch(baseUrl, { cache: "no-store" }));
      return data.map(mapTaskDto);
    },
    async createTask(input) {
      const data = await parseJson<TodoApiTaskDto>(
        await fetch(baseUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(input),
        }),
      );

      return mapTaskDto(data);
    },
    async updateTask(id, input) {
      const data = await parseJson<TodoApiTaskDto>(
        await fetch(`${baseUrl}/${id}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(input),
        }),
      );

      return mapTaskDto(data);
    },
    async deleteTask(id) {
      const response = await fetch(`${baseUrl}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }
    },
  };
}

export function getInitialTodoScreenData(): TodoScreenData {
  return {
    tasks: initialTasks.map(cloneTask),
    notes: [...defaultNotes],
  };
}
