import React, { useState } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { UserCircle, Envelope, ShieldStar } from "@phosphor-icons/react";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";
import PageContainer from "@/components/PageContainer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Profile() {
    const { user, refresh } = useAuth();
    const [name, setName] = useState(user?.name || "");
    const [saving, setSaving] = useState(false);

    const save = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await api.put("/profile", { name });
            await refresh();
            toast.success("Profile updated");
        } catch (e) {
            toast.error(e.response?.data?.detail || "Failed to update");
        } finally {
            setSaving(false);
        }
    };

    return (
        <PageContainer testId="profile-page">
            <div className="mb-8">
                <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">account</div>
                <h1 className="mt-1 font-heading text-3xl lg:text-4xl font-bold">Profile</h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="lg:col-span-1 rounded-2xl border border-border/60 bg-card/40 p-6"
                >
                    <div className="flex flex-col items-center text-center">
                        <div className="w-20 h-20 rounded-full bg-primary/10 border border-primary/40 flex items-center justify-center">
                            <UserCircle size={44} weight="duotone" className="text-primary" />
                        </div>
                        <div className="mt-4 font-heading text-lg font-semibold">{user?.name}</div>
                        <div className="text-xs text-muted-foreground font-mono">{user?.email}</div>
                        <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-widest border border-primary/40 bg-primary/10 text-primary">
                            <ShieldStar size={12} weight="fill" /> {user?.role || "user"}
                        </div>
                    </div>
                </motion.div>

                <form
                    onSubmit={save}
                    className="lg:col-span-2 rounded-2xl border border-border/60 bg-card/40 p-6 space-y-4"
                    data-testid="profile-form"
                >
                    <div>
                        <Label htmlFor="name">Full name</Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="mt-1.5 h-11"
                            data-testid="profile-name-input"
                        />
                    </div>
                    <div>
                        <Label htmlFor="email">Email</Label>
                        <div className="relative mt-1.5">
                            <Envelope
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                            />
                            <Input
                                id="email"
                                value={user?.email || ""}
                                disabled
                                className="pl-10 h-11 opacity-70"
                                data-testid="profile-email-input"
                            />
                        </div>
                        <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mt-1">
                            Email is immutable
                        </div>
                    </div>

                    <div className="pt-2">
                        <Button type="submit" disabled={saving} data-testid="profile-save-btn">
                            {saving ? "Saving…" : "Save changes"}
                        </Button>
                    </div>
                </form>
            </div>
        </PageContainer>
    );
}
