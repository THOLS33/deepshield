import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
    UsersThree,
    Trash,
    Detective,
    ShieldCheck,
    Warning,
    ChartLine,
} from "@phosphor-icons/react";
import api from "@/lib/api";
import PageContainer from "@/components/PageContainer";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function Stat({ icon: Icon, label, value, tone }) {
    const tones = {
        primary: "text-primary border-primary/30 bg-primary/5",
        destructive: "text-destructive border-destructive/30 bg-destructive/5",
        secondary: "text-secondary border-secondary/30 bg-secondary/5",
        muted: "border-border/60 bg-card/40",
    };
    return (
        <div className="rounded-2xl border border-border/60 bg-card/40 p-5">
            <div className="flex items-center justify-between">
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${tones[tone] || tones.muted}`}>
                    <Icon size={20} weight="duotone" />
                </div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    {label}
                </span>
            </div>
            <div className="mt-4 font-heading text-3xl font-bold tabular-nums">{value}</div>
        </div>
    );
}

export default function Admin() {
    const [users, setUsers] = useState([]);
    const [preds, setPreds] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    const load = async () => {
        setLoading(true);
        try {
            const [{ data: u }, { data: p }, { data: s }] = await Promise.all([
                api.get("/admin/users"),
                api.get("/admin/predictions"),
                api.get("/admin/stats"),
            ]);
            setUsers(u);
            setPreds(p);
            setStats(s);
        } catch (e) {
            toast.error("Failed to load admin data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const deleteUser = async (id) => {
        try {
            await api.delete(`/admin/users/${id}`);
            setUsers((u) => u.filter((x) => x.id !== id));
            toast.success("User deleted");
        } catch (e) {
            toast.error(e.response?.data?.detail || "Delete failed");
        }
    };

    const deletePrediction = async (id) => {
        try {
            await api.delete(`/admin/predictions/${id}`);
            setPreds((p) => p.filter((x) => x.id !== id));
            toast.success("Deleted");
        } catch {
            toast.error("Delete failed");
        }
    };

    return (
        <PageContainer testId="admin-page">
            <div className="mb-8">
                <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-secondary">
                    admin control
                </div>
                <h1 className="mt-1 font-heading text-3xl lg:text-4xl font-bold">Admin Panel</h1>
                <p className="text-sm text-muted-foreground mt-2">
                    Manage users and monitor system-wide detection activity.
                </p>
            </div>

            {loading || !stats ? (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {[0, 1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-28 rounded-2xl" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Stat icon={UsersThree} label="Total Users" value={stats.total_users} tone="secondary" />
                    <Stat icon={Detective} label="Total Scans" value={stats.total_scans} tone="muted" />
                    <Stat icon={ShieldCheck} label="Real" value={stats.real_count} tone="primary" />
                    <Stat icon={Warning} label="Fake" value={stats.fake_count} tone="destructive" />
                </div>
            )}

            <Tabs defaultValue="users" className="mt-8">
                <TabsList data-testid="admin-tabs">
                    <TabsTrigger value="users" data-testid="admin-tab-users">
                        Users
                    </TabsTrigger>
                    <TabsTrigger value="predictions" data-testid="admin-tab-predictions">
                        Predictions
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="users">
                    <div className="rounded-2xl border border-border/60 bg-card/40 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-left font-mono text-[10px] uppercase tracking-widest text-muted-foreground border-b border-border/60">
                                        <th className="p-3">Name</th>
                                        <th className="p-3">Email</th>
                                        <th className="p-3">Role</th>
                                        <th className="p-3">Scans</th>
                                        <th className="p-3">Joined</th>
                                        <th className="p-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody data-testid="admin-users-table">
                                    {users.map((u) => (
                                        <tr key={u.id} className="border-b border-border/40" data-testid={`user-row-${u.id}`}>
                                            <td className="p-3 font-medium">{u.name}</td>
                                            <td className="p-3 text-muted-foreground">{u.email}</td>
                                            <td className="p-3">
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-widest border ${
                                                        u.role === "admin"
                                                            ? "text-secondary border-secondary/40 bg-secondary/10"
                                                            : "text-muted-foreground border-border/60"
                                                    }`}
                                                >
                                                    {u.role}
                                                </span>
                                            </td>
                                            <td className="p-3 font-mono tabular-nums">{u.scans}</td>
                                            <td className="p-3 text-xs text-muted-foreground font-mono">
                                                {u.created_at?.slice(0, 10)}
                                            </td>
                                            <td className="p-3 text-right">
                                                {u.role !== "admin" && (
                                                    <AlertDialog>
                                                        <AlertDialogTrigger asChild>
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="text-destructive border-destructive/40"
                                                                data-testid={`admin-delete-user-${u.id}`}
                                                            >
                                                                <Trash size={14} />
                                                            </Button>
                                                        </AlertDialogTrigger>
                                                        <AlertDialogContent>
                                                            <AlertDialogHeader>
                                                                <AlertDialogTitle>Delete user?</AlertDialogTitle>
                                                                <AlertDialogDescription>
                                                                    This will delete the user and all their scans.
                                                                </AlertDialogDescription>
                                                            </AlertDialogHeader>
                                                            <AlertDialogFooter>
                                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                <AlertDialogAction
                                                                    onClick={() => deleteUser(u.id)}
                                                                    className="bg-destructive text-destructive-foreground"
                                                                    data-testid={`admin-delete-user-confirm-${u.id}`}
                                                                >
                                                                    Delete
                                                                </AlertDialogAction>
                                                            </AlertDialogFooter>
                                                        </AlertDialogContent>
                                                    </AlertDialog>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="predictions">
                    <div className="rounded-2xl border border-border/60 bg-card/40 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-left font-mono text-[10px] uppercase tracking-widest text-muted-foreground border-b border-border/60">
                                        <th className="p-3">Image</th>
                                        <th className="p-3">User</th>
                                        <th className="p-3">Prediction</th>
                                        <th className="p-3">Confidence</th>
                                        <th className="p-3">Date</th>
                                        <th className="p-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody data-testid="admin-predictions-table">
                                    {preds.map((p) => (
                                        <tr key={p.id} className="border-b border-border/40">
                                            <td className="p-3 font-medium truncate max-w-[180px]">{p.image_name}</td>
                                            <td className="p-3 text-muted-foreground">{p.user_email}</td>
                                            <td className="p-3">
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-widest border ${
                                                        p.prediction === "FAKE"
                                                            ? "text-destructive border-destructive/40 bg-destructive/10"
                                                            : "text-primary border-primary/40 bg-primary/10"
                                                    }`}
                                                >
                                                    {p.prediction}
                                                </span>
                                            </td>
                                            <td className="p-3 font-mono tabular-nums">{p.confidence}%</td>
                                            <td className="p-3 text-xs text-muted-foreground font-mono">
                                                {p.created_at?.slice(0, 16).replace("T", " ")}
                                            </td>
                                            <td className="p-3 text-right">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => deletePrediction(p.id)}
                                                    className="text-destructive border-destructive/40"
                                                    data-testid={`admin-delete-prediction-${p.id}`}
                                                >
                                                    <Trash size={14} />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </PageContainer>
    );
}
