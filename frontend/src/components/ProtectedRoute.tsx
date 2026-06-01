import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/features/auth/AuthContext";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { accessToken, isLoading } = useAuth();
  if (isLoading) return <div style={{ padding: 24 }}>loading…</div>;
  if (!accessToken) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
