import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldCheck, User, Envelope, Lock, ArrowRight } from "@phosphor-icons/react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Signup() {
    const { signup } = useAuth();
    const navigate = useNavigate();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        const res = await signup(name, email, password);
        setLoading(false);
        if (res.ok) navigate("/dashboard");
        else setError(res.error || "Signup failed");
    };

    return (
        <div className="min-h-screen bg-background text-foreground relative overflow-hidden flex items-center justify-center px-4 py-10">
            <div className="absolute inset-0 grid-backdrop opacity-40" />
            <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-secondary/10 blur-[140px] pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="relative w-full max-w-md"
            >
                <Link
                    to="/"
                    className="flex items-center gap-2 justify-center mb-8"
                    data-testid="signup-logo-link"
                >
                    <ShieldCheck size={28} weight="duotone" className="text-primary" />
                    <span className="font-heading font-bold text-xl">
                        Deep<span className="text-primary">Shield</span>
                    </span>
                </Link>

                <div className="glass rounded-2xl p-8">
                    <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-primary">
                        create account
                    </div>
                    <h1 className="font-heading text-3xl font-bold mt-1">Join DeepShield</h1>
                    <p className="text-sm text-muted-foreground mt-2">
                        Get analyst-grade detection with your first scan.
                    </p>

                    <form onSubmit={submit} className="mt-8 space-y-4" data-testid="signup-form">
                        <div>
                            <Label htmlFor="name" className="text-xs font-mono uppercase tracking-widest">
                                Name
                            </Label>
                            <div className="relative mt-1.5">
                                <User
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                />
                                <Input
                                    id="name"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Jane Analyst"
                                    className="pl-10 h-11"
                                    data-testid="signup-name-input"
                                />
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="email" className="text-xs font-mono uppercase tracking-widest">
                                Email
                            </Label>
                            <div className="relative mt-1.5">
                                <Envelope
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                />
                                <Input
                                    id="email"
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    className="pl-10 h-11"
                                    data-testid="signup-email-input"
                                />
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="password" className="text-xs font-mono uppercase tracking-widest">
                                Password
                            </Label>
                            <div className="relative mt-1.5">
                                <Lock
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                />
                                <Input
                                    id="password"
                                    type="password"
                                    required
                                    minLength={6}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="At least 6 characters"
                                    className="pl-10 h-11"
                                    data-testid="signup-password-input"
                                />
                            </div>
                        </div>

                        {error && (
                            <div
                                className="text-sm text-destructive bg-destructive/10 border border-destructive/40 rounded-lg px-3 py-2"
                                data-testid="signup-error"
                            >
                                {error}
                            </div>
                        )}

                        <Button
                            type="submit"
                            className="w-full h-11"
                            disabled={loading}
                            data-testid="signup-submit-btn"
                        >
                            {loading ? "Creating account…" : "Create account"}
                            {!loading && <ArrowRight size={16} className="ml-2" />}
                        </Button>
                    </form>

                    <div className="mt-6 text-center text-sm text-muted-foreground">
                        Already have an account?{" "}
                        <Link to="/login" className="text-primary hover:underline" data-testid="login-link">
                            Sign in
                        </Link>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
