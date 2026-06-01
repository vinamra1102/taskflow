import { useMemo } from "react";
import type { TaskStatus } from "@/api/types";
import { useTaskList } from "./useTasks";
import TaskList from "./TaskList";
import styles from "./DashboardPage.module.css";

interface Counts {
  total: number;
  todo: number;
  in_progress: number;
  done: number;
}

const ZERO: Counts = { total: 0, todo: 0, in_progress: 0, done: 0 };

export default function DashboardPage() {
  const { data } = useTaskList();

  const counts = useMemo<Counts>(() => {
    if (!data) return ZERO;
    const next: Counts = { total: data.length, todo: 0, in_progress: 0, done: 0 };
    for (const task of data) {
      next[task.status as TaskStatus] += 1;
    }
    return next;
  }, [data]);

  return (
    <div className={styles.page}>
      <div className={styles.summary}>
        <SummaryCard label="total" value={counts.total} accent="primary" />
        <SummaryCard label="todo" value={counts.todo} accent="todo" />
        <SummaryCard label="in progress" value={counts.in_progress} accent="in_progress" />
        <SummaryCard label="done" value={counts.done} accent="done" />
      </div>
      <TaskList />
    </div>
  );
}

interface SummaryProps {
  label: string;
  value: number;
  accent: "primary" | "todo" | "in_progress" | "done";
}

function SummaryCard({ label, value, accent }: SummaryProps) {
  return (
    <div className={styles.card}>
      <span className={`${styles.dot} ${styles[accent]}`} />
      <div>
        <div className={styles.value}>{value}</div>
        <div className={styles.label}>{label}</div>
      </div>
    </div>
  );
}
