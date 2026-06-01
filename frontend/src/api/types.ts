export type TaskStatus = "todo" | "in_progress" | "done";

export interface TaskOut {
  id: string;
  owner_id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface TaskInput {
  title: string;
  description?: string | null;
  status?: TaskStatus;
  due_date?: string | null;
}
