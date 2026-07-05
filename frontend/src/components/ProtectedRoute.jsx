import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { ShieldCheck } from "@phosphor-icons/react";

export default function ProtectedRoute({ children, adminOnly = false }) {
    const { user } = useAuth();

    if (user === null) {
        return (
            <div
                className="min-h-screen flex items-center justify-center bg-background"
                data-testid="protected-route-loading"
            >
                <div className="flex flex-col items-center gap-3">
                    <ShieldCheck size={44} weight="duotone" className="text-primary animate-pulse" />
                    <span className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
                        Verifying session
                    </span>
                </div>
            </div>
        );
    }
    if (user === false) return <Navigate to="/login" replace />;
    if (adminOnly && user.role !== "admin") return <Navigate to="/dashboard" replace />;
    return children;
}
