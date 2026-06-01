import { FormEvent, useState } from "react";
import { z } from "zod";
import { useCreateTask } from "./useTasks";

const schema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().optional(),
});

export default function TaskForm() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const create = useCreateTask();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = schema.safeParse({ title, description: description || undefined });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "invalid input");
      return;
    }
    try {
      await create.mutateAsync(parsed.data);
      setTitle("");
      setDescription("");
    } catch {
      setError("failed to create task");
    }
  }

  return (
    <form onSubmit={onSubmit} style={{ marginBottom: 24 }}>
      <input
        placeholder="task title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        style={{ display: "block", width: "100%", marginBottom: 8 }}
      />
      <textarea
        placeholder="description (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        style={{ display: "block", width: "100%", marginBottom: 8 }}
      />
      {error && <p style={{ color: "crimson" }}>{error}</p>}
      <button type="submit" disabled={create.isPending}>
        {create.isPending ? "adding…" : "add task"}
      </button>
    </form>
  );
}
