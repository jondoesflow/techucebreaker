import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import Loading from "./Loading";

export default function AdminGate({ children }: { children: ReactNode }) {
  const { user, loading, isAdmin } = useAuth();
  if (loading) return <Loading />;
  if (!user || !isAdmin) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
