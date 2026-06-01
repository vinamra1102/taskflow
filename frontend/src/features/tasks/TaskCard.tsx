import { Task, TaskStatus } from "./useTasks";

const STATUS_STYLES: Record<TaskStatus, { bg: string; fg: string; label: string }> = {
  todo: { bg: "#e5e7eb", fg: "#374151", label: "todo" },
  in_progress: { bg: "#fef3c7", fg: "#92400e", label: "in progress" },
  done: { bg: "#d1fae5", fg: "#065f46", label: "done" },
};

export default function TaskCard({ task }: { task: Task }) {
  const s = STATUS_STYLES[task.status];
  return (
    <div
      style={{
        border: "1px solid #e5e7eb",
        borderRadius: 8,
        padding: 16,
        marginBottom: 12,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <h3 style={{ margin: 0 }}>{task.title}</h3>
        <span
          style={{
            background: s.bg,
            color: s.fg,
            padding: "2px 8px",
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 600,
            whiteSpace: "nowrap",
          }}
        >
          {s.label}
        </span>
      </div>
      {task.description && <p style={{ marginTop: 8, color: "#4b5563" }}>{task.description}</p>}
    </div>
  );
}
