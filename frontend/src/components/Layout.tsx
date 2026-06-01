import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/features/auth/AuthContext";

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  return (
    <div style={{ minHeight: "100vh", fontFamily: "system-ui, sans-serif" }}>
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "12px 24px",
          borderBottom: "1px solid #e5e5e5",
        }}
      >
        <Link to="/" style={{ fontWeight: 600, textDecoration: "none", color: "inherit" }}>
          taskflow
        </Link>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          {user && <span style={{ color: "#666" }}>{user.email}</span>}
          <button onClick={() => void logout()}>log out</button>
        </div>
      </header>
      <main style={{ padding: 24 }}>{children}</main>
    </div>
  );
}
