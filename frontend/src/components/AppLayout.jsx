import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
    ShieldCheck,
    House,
    UploadSimple,
    ClockCounterClockwise,
    UserCircle,
    GearSix,
    UsersThree,
    SignOut,
    Moon,
    Sun,
} from "@phosphor-icons/react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";

const NAV = [
    { to: "/dashboard", label: "Dashboard", icon: House, testId: "nav-dashboard" },
    { to: "/upload", label: "Scan Image", icon: UploadSimple, testId: "nav-upload" },
    { to: "/history", label: "History", icon: ClockCounterClockwise, testId: "nav-history" },
    { to: "/profile", label: "Profile", icon: UserCircle, testId: "nav-profile" },
    { to: "/settings", label: "Settings", icon: GearSix, testId: "nav-settings" },
];

export default function AppLayout({ children }) {
    const { user, logout } = useAuth();
    const { theme, toggle } = useTheme();
    const navigate = useNavigate();

    const onLogout = async () => {
        await logout();
        navigate("/");
    };

    return (
        <div className="min-h-screen flex bg-background text-foreground">
            {/* Sidebar */}
            <aside
                className="hidden lg:flex w-64 shrink-0 flex-col border-r border-border/50 bg-card/40 backdrop-blur-xl"
                data-testid="app-sidebar"
            >
                <NavLink to="/dashboard" className="flex items-center gap-2 px-6 py-6">
                    <ShieldCheck size={28} weight="duotone" className="text-primary" />
                    <span className="font-heading font-bold text-lg tracking-tight">
                        Deep<span className="text-primary">Shield</span>
                    </span>
                </NavLink>

                <div className="px-3 space-y-1 flex-1">
                    {NAV.map((n) => (
                        <NavLink
                            key={n.to}
                            to={n.to}
                            data-testid={n.testId}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                                    isActive
                                        ? "bg-primary/10 text-primary border border-primary/30"
                                        : "text-muted-foreground hover:text-foreground hover:bg-muted/60 border border-transparent"
                                }`
                            }
                        >
                            <n.icon size={18} weight="duotone" />
                            <span className="font-medium">{n.label}</span>
                        </NavLink>
                    ))}
                    {user?.role === "admin" && (
                        <NavLink
                            to="/admin"
                            data-testid="nav-admin"
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                                    isActive
                                        ? "bg-secondary/10 text-secondary border border-secondary/30"
                                        : "text-muted-foreground hover:text-foreground hover:bg-muted/60 border border-transparent"
                                }`
                            }
                        >
                            <UsersThree size={18} weight="duotone" />
                            <span className="font-medium">Admin Panel</span>
                        </NavLink>
                    )}
                </div>

                <div className="p-3 border-t border-border/50 space-y-2">
                    <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-muted/40">
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center font-mono text-xs uppercase text-primary border border-primary/30">
                            {(user?.name || user?.email || "U").slice(0, 2)}
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium truncate" data-testid="sidebar-user-name">
                                {user?.name || "User"}
                            </div>
                            <div className="text-xs text-muted-foreground truncate">{user?.email}</div>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={toggle}
                            className="flex-1"
                            data-testid="toggle-theme-btn"
                        >
                            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={onLogout}
                            className="flex-1"
                            data-testid="logout-btn"
                        >
                            <SignOut size={16} />
                        </Button>
                    </div>
                </div>
            </aside>

            {/* Main */}
            <div className="flex-1 min-w-0 flex flex-col">
                {/* Mobile top bar */}
                <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-border/60 bg-background/70 backdrop-blur-xl sticky top-0 z-30">
                    <NavLink to="/dashboard" className="flex items-center gap-2">
                        <ShieldCheck size={22} weight="duotone" className="text-primary" />
                        <span className="font-heading font-bold">DeepShield</span>
                    </NavLink>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={toggle}
                            className="h-9 w-9"
                            data-testid="mobile-toggle-theme"
                        >
                            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={onLogout}
                            className="h-9 w-9"
                            data-testid="mobile-logout"
                        >
                            <SignOut size={16} />
                        </Button>
                    </div>
                </header>

                {/* Mobile tab nav */}
                <nav className="lg:hidden overflow-x-auto border-b border-border/60 bg-card/40 px-2 py-2 flex gap-2">
                    {NAV.map((n) => (
                        <NavLink
                            key={n.to}
                            to={n.to}
                            data-testid={`mobile-${n.testId}`}
                            className={({ isActive }) =>
                                `shrink-0 flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium ${
                                    isActive
                                        ? "bg-primary/15 text-primary border border-primary/40"
                                        : "text-muted-foreground border border-transparent hover:bg-muted/40"
                                }`
                            }
                        >
                            <n.icon size={16} weight="duotone" />
                            {n.label}
                        </NavLink>
                    ))}
                    {user?.role === "admin" && (
                        <NavLink
                            to="/admin"
                            data-testid="mobile-nav-admin"
                            className={({ isActive }) =>
                                `shrink-0 flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium ${
                                    isActive
                                        ? "bg-secondary/15 text-secondary border border-secondary/40"
                                        : "text-muted-foreground border border-transparent hover:bg-muted/40"
                                }`
                            }
                        >
                            <UsersThree size={16} weight="duotone" />
                            Admin
                        </NavLink>
                    )}
                </nav>

                <motion.main
                    key={typeof window !== "undefined" ? window.location.pathname : "route"}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="flex-1 min-w-0"
                >
                    {children}
                </motion.main>
            </div>
        </div>
    );
}
