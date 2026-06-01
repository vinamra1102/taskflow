import { useTaskList } from "./useTasks";
import TaskCard from "./TaskCard";
import TaskForm from "./TaskForm";

export default function TaskList() {
  const { data, isLoading, isError } = useTaskList();

  return (
    <div style={{ maxWidth: 720 }}>
      <h1>your tasks</h1>
      <TaskForm />
      {isLoading && <p>loading…</p>}
      {isError && <p style={{ color: "crimson" }}>failed to load tasks</p>}
      {data && data.length === 0 && <p style={{ color: "#6b7280" }}>no tasks yet</p>}
      {data?.map((task) => (
        <TaskCard key={task.id} task={task} />
      ))}
    </div>
  );
}
