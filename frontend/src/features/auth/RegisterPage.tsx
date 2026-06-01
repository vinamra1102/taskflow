import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { z } from "zod";
import { useAuth } from "./AuthContext";
import styles from "./AuthPage.module.css";

const schema = z.object({
  email: z.string().email("enter a valid email"),
  password: z.string().min(8, "password must be at least 8 characters"),
});

export default function RegisterPage() {
  const { register, accessToken } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (accessToken) return <Navigate to="/" replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = schema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "invalid input");
      return;
    }
    setSubmitting(true);
    try {
      await register(parsed.data.email, parsed.data.password);
      navigate("/", { replace: true });
    } catch {
      setError("could not register — email may already be taken");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <div className={styles.brand}>taskflow</div>
        <p className={styles.subtitle}>create your account</p>
        <form className={styles.form} onSubmit={onSubmit} noValidate>
          <label className={styles.field}>
            <span className={styles.label}>email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              autoFocus
              required
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>
          {error && <p className={styles.error}>{error}</p>}
          <button type="submit" className={styles.submit} disabled={submitting}>
            {submitting ? "creating…" : "register"}
          </button>
        </form>
        <div className={styles.footer}>
          already have an account? <Link to="/login">log in</Link>
        </div>
      </div>
    </div>
  );
}
