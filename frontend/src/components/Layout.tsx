import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/features/auth/AuthContext";
import styles from "./Layout.module.css";

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();

  return (
    <div className={styles.shell}>
      <header className={styles.navbar}>
        <Link to="/" className={styles.brand}>
          taskflow
        </Link>
        <div className={styles.userEmail}>{user?.email}</div>
        <button className={styles.logout} onClick={() => void logout()}>
          log out
        </button>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
