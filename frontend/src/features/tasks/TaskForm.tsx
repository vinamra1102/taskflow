import { FormEvent, useState } from "react";
import { z } from "zod";
import Modal from "@/components/Modal";
import type { TaskOut, TaskStatus } from "@/api/types";
import { useCreateTask, useUpdateTask } from "./useTasks";
import styles from "./TaskForm.module.css";

interface Props {
  task?: TaskOut;
  onClose: () => void;
}

const schema = z.object({
  title: z.string().trim().min(1, "title is required").max(200, "title is too long"),
  description: z.string().max(2000).optional(),
  status: z.enum(["todo", "in_progress", "done"]),
  due_date: z.string().optional(),
});

type FieldErrors = Partial<Record<"title" | "description" | "status" | "due_date", string>>;

function toDateInput(iso: string | null | undefined): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

function toIsoOrNull(value: string): string | null {
  if (!value) return null;
  return new Date(`${value}T00:00:00Z`).toISOString();
}

export default function TaskForm({ task, onClose }: Props) {
  const isEdit = Boolean(task);
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? "todo");
  const [dueDate, setDueDate] = useState(toDateInput(task?.due_date));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const createMut = useCreateTask();
  const updateMut = useUpdateTask();
  const pending = createMut.isPending || updateMut.isPending;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErrors({});
    setSubmitError(null);

    const parsed = schema.safeParse({
      title,
      description: description || undefined,
      status,
      due_date: dueDate || undefined,
    });
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string" && key in {
          title: 1, description: 1, status: 1, due_date: 1,
        }) {
          next[key as keyof FieldErrors] = issue.message;
        }
      }
      setErrors(next);
      return;
    }

    const payload = {
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      status: parsed.data.status,
      due_date: toIsoOrNull(parsed.data.due_date ?? ""),
    };

    try {
      if (isEdit && task) {
        await updateMut.mutateAsync({ id: task.id, patch: payload });
      } else {
        await createMut.mutateAsync(payload);
      }
      onClose();
    } catch {
      setSubmitError(isEdit ? "failed to save changes" : "failed to create task");
    }
  }

  return (
    <Modal title={isEdit ? "edit task" : "new task"} onClose={onClose}>
      <form className={styles.form} onSubmit={onSubmit} noValidate>
        <label className={styles.field}>
          <span className={styles.label}>title</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            autoFocus
          />
          {errors.title && <span className={styles.error}>{errors.title}</span>}
        </label>

        <label className={styles.field}>
          <span className={styles.label}>description</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
          />
          {errors.description && <span className={styles.error}>{errors.description}</span>}
        </label>

        <div className={styles.row}>
          <label className={styles.field}>
            <span className={styles.label}>status</span>
            <select value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>
              <option value="todo">todo</option>
              <option value="in_progress">in progress</option>
              <option value="done">done</option>
            </select>
          </label>

          <label className={styles.field}>
            <span className={styles.label}>due date</span>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </label>
        </div>

        {submitError && <div className={styles.error}>{submitError}</div>}

        <div className={styles.actions}>
          <button type="button" className={styles.secondary} onClick={onClose}>
            cancel
          </button>
          <button type="submit" className={styles.primary} disabled={pending}>
            {pending ? "saving…" : isEdit ? "save" : "create task"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
