import { useState } from "react";
import type { TaskOut, TaskStatus } from "@/api/types";
import { useDeleteTask, useUpdateTask } from "./useTasks";
import styles from "./TaskCard.module.css";

const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: "todo",
  in_progress: "in progress",
  done: "done",
};

const NEXT_STATUS: Record<TaskStatus, TaskStatus> = {
  todo: "in_progress",
  in_progress: "done",
  done: "todo",
};

interface Props {
  task: TaskOut;
  onEdit: (task: TaskOut) => void;
}

function formatDueDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function TaskCard({ task, onEdit }: Props) {
  const updateMut = useUpdateTask();
  const deleteMut = useDeleteTask();
  const [confirming, setConfirming] = useState(false);

  function cycleStatus() {
    if (updateMut.isPending) return;
    updateMut.mutate({ id: task.id, patch: { status: NEXT_STATUS[task.status] } });
  }

  function onDeleteClick() {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    deleteMut.mutate(task.id);
  }

  return (
    <article className={styles.card}>
      <div className={styles.head}>
        <h3 className={styles.title}>{task.title}</h3>
        <button
          type="button"
          className={`${styles.badge} ${styles[task.status]}`}
          onClick={cycleStatus}
          disabled={updateMut.isPending}
          aria-label={`status: ${STATUS_LABEL[task.status]} (click to change)`}
        >
          {STATUS_LABEL[task.status]}
        </button>
      </div>

      {task.description && <p className={styles.description}>{task.description}</p>}

      <div className={styles.foot}>
        <span className={styles.due}>
          {task.due_date ? `due ${formatDueDate(task.due_date)}` : ""}
        </span>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.action}
            onClick={() => onEdit(task)}
          >
            edit
          </button>
          {confirming ? (
            <>
              <button
                type="button"
                className={`${styles.action} ${styles.danger}`}
                onClick={onDeleteClick}
              >
                confirm
              </button>
              <button
                type="button"
                className={styles.action}
                onClick={() => setConfirming(false)}
              >
                cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              className={`${styles.action} ${styles.danger}`}
              onClick={onDeleteClick}
            >
              delete
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
