import { useState } from "react";
import type { TaskOut } from "@/api/types";
import { useTaskList } from "./useTasks";
import TaskCard from "./TaskCard";
import TaskForm from "./TaskForm";
import styles from "./TaskList.module.css";

export default function TaskList() {
  const { data, isLoading, isError, refetch } = useTaskList();
  const [editing, setEditing] = useState<TaskOut | null>(null);
  const [creating, setCreating] = useState(false);

  function openCreate() {
    setEditing(null);
    setCreating(true);
  }

  function openEdit(task: TaskOut) {
    setCreating(false);
    setEditing(task);
  }

  function closeForm() {
    setCreating(false);
    setEditing(null);
  }

  return (
    <section>
      <div className={styles.header}>
        <h2 className={styles.heading}>tasks</h2>
        <button className={styles.newButton} onClick={openCreate}>
          + new task
        </button>
      </div>

      {isLoading && (
        <div className={styles.list} aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className={styles.skeleton} />
          ))}
        </div>
      )}

      {isError && (
        <div className={styles.errorState}>
          <p>could not load tasks.</p>
          <button className={styles.newButton} onClick={() => void refetch()}>
            retry
          </button>
        </div>
      )}

      {data && data.length === 0 && (
        <div className={styles.emptyState}>
          <p className={styles.emptyText}>no tasks yet</p>
          <button className={styles.newButton} onClick={openCreate}>
            create your first task
          </button>
        </div>
      )}

      {data && data.length > 0 && (
        <div className={styles.list}>
          {data.map((task) => (
            <TaskCard key={task.id} task={task} onEdit={openEdit} />
          ))}
        </div>
      )}

      {(creating || editing) && (
        <TaskForm task={editing ?? undefined} onClose={closeForm} />
      )}
    </section>
  );
}
