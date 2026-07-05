import React, { useState } from "react";
import { toast } from "sonner";
import { Lock, Sun, Moon } from "@phosphor-icons/react";
import { useTheme } from "@/contexts/ThemeContext";
import api, { formatApiErrorDetail } from "@/lib/api";
import PageContainer from "@/components/PageContainer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function Settings() {
    const { theme, toggle } = useTheme();
    const [current, setCurrent] = useState("");
    const [next, setNext] = useState("");
    const [saving, setSaving] = useState(false);

    const changePassword = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await api.post("/auth/change-password", {
                current_password: current,
                new_password: next,
            });
            setCurrent("");
            setNext("");
            toast.success("Password changed");
        } catch (e) {
            toast.error(formatApiErrorDetail(e.response?.data?.detail) || "Failed");
        } finally {
            setSaving(false);
        }
    };

    return (
        <PageContainer testId="settings-page">
            <div className="mb-8">
                <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">preferences</div>
                <h1 className="mt-1 font-heading text-3xl lg:text-4xl font-bold">Settings</h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="rounded-2xl border border-border/60 bg-card/40 p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="font-heading text-lg font-bold">Appearance</h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                Switch between dark analyst mode and light mode.
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            {theme === "dark" ? (
                                <Moon size={18} weight="duotone" className="text-primary" />
                            ) : (
                                <Sun size={18} weight="duotone" className="text-primary" />
                            )}
                            <Switch
                                checked={theme === "dark"}
                                onCheckedChange={toggle}
                                data-testid="theme-switch"
                            />
                        </div>
                    </div>
                </section>

                <form
                    onSubmit={changePassword}
                    className="rounded-2xl border border-border/60 bg-card/40 p-6 space-y-4"
                    data-testid="change-password-form"
                >
                    <div className="flex items-center gap-2">
                        <Lock size={18} weight="duotone" className="text-primary" />
                        <h2 className="font-heading text-lg font-bold">Change password</h2>
                    </div>
                    <div>
                        <Label htmlFor="cur">Current password</Label>
                        <Input
                            id="cur"
                            type="password"
                            required
                            value={current}
                            onChange={(e) => setCurrent(e.target.value)}
                            className="mt-1.5 h-11"
                            data-testid="current-password-input"
                        />
                    </div>
                    <div>
                        <Label htmlFor="next">New password</Label>
                        <Input
                            id="next"
                            type="password"
                            required
                            minLength={6}
                            value={next}
                            onChange={(e) => setNext(e.target.value)}
                            className="mt-1.5 h-11"
                            data-testid="new-password-settings-input"
                        />
                    </div>
                    <Button type="submit" disabled={saving} data-testid="change-password-btn">
                        {saving ? "Updating…" : "Update password"}
                    </Button>
                </form>
            </div>
        </PageContainer>
    );
}
