import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldCheck, Envelope, Lock, Copy, CheckCircle } from "@phosphor-icons/react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPassword() {
    const { forgotPassword, resetPassword } = useAuth();
    const [email, setEmail] = useState("");
    const [devToken, setDevToken] = useState("");
    const [token, setToken] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    const requestReset = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setMessage("");
        const res = await forgotPassword(email);
        setLoading(false);
        if (res.ok) {
            setMessage("Reset token generated. Check the box below and paste it to continue.");
            if (res.dev_token) {
                setDevToken(res.dev_token);
                setToken(res.dev_token);
            }
            setStep(2);
        } else {
            setError(res.error || "Failed");
        }
    };

    const submitReset = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        const res = await resetPassword(token, newPassword);
        setLoading(false);
        if (res.ok) {
            setMessage("Password reset successful. You can now sign in.");
            setStep(3);
        } else {
            setError(res.error || "Failed");
        }
    };

    return (
        <div className="min-h-screen bg-background text-foreground relative overflow-hidden flex items-center justify-center px-4 py-10">
            <div className="absolute inset-0 grid-backdrop opacity-40" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-primary/10 blur-[140px] pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative w-full max-w-md"
            >
                <Link
                    to="/"
                    className="flex items-center gap-2 justify-center mb-8"
                    data-testid="forgot-logo-link"
                >
                    <ShieldCheck size={28} weight="duotone" className="text-primary" />
                    <span className="font-heading font-bold text-xl">
                        Deep<span className="text-primary">Shield</span>
                    </span>
                </Link>

                <div className="glass rounded-2xl p-8">
                    <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-primary">
                        password recovery
                    </div>
                    <h1 className="font-heading text-3xl font-bold mt-1">Reset password</h1>

                    {step === 1 && (
                        <form onSubmit={requestReset} className="mt-6 space-y-4" data-testid="forgot-step-1">
                            <div>
                                <Label htmlFor="email">Email</Label>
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
                                        className="pl-10 h-11"
                                        placeholder="you@example.com"
                                        data-testid="forgot-email-input"
                                    />
                                </div>
                            </div>
                            <Button
                                type="submit"
                                className="w-full h-11"
                                disabled={loading}
                                data-testid="forgot-submit-btn"
                            >
                                {loading ? "Requesting…" : "Send reset token"}
                            </Button>
                        </form>
                    )}

                    {step === 2 && (
                        <form onSubmit={submitReset} className="mt-6 space-y-4" data-testid="forgot-step-2">
                            {devToken && (
                                <div
                                    className="rounded-lg border border-primary/40 bg-primary/5 p-3 text-xs font-mono break-all"
                                    data-testid="dev-token-box"
                                >
                                    <div className="flex items-center justify-between gap-2 mb-1 text-primary uppercase text-[10px] tracking-widest">
                                        <span>Dev reset token</span>
                                        <button
                                            type="button"
                                            onClick={() => navigator.clipboard?.writeText(devToken)}
                                            className="text-primary hover:brightness-125"
                                            data-testid="copy-token-btn"
                                        >
                                            <Copy size={14} />
                                        </button>
                                    </div>
                                    {devToken}
                                </div>
                            )}
                            <div>
                                <Label htmlFor="token">Reset token</Label>
                                <Input
                                    id="token"
                                    required
                                    value={token}
                                    onChange={(e) => setToken(e.target.value)}
                                    placeholder="Paste reset token"
                                    className="mt-1.5 h-11 font-mono text-xs"
                                    data-testid="reset-token-input"
                                />
                            </div>
                            <div>
                                <Label htmlFor="new-password">New password</Label>
                                <div className="relative mt-1.5">
                                    <Lock
                                        size={18}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                    />
                                    <Input
                                        id="new-password"
                                        type="password"
                                        minLength={6}
                                        required
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        className="pl-10 h-11"
                                        placeholder="At least 6 characters"
                                        data-testid="new-password-input"
                                    />
                                </div>
                            </div>
                            <Button
                                type="submit"
                                className="w-full h-11"
                                disabled={loading}
                                data-testid="reset-submit-btn"
                            >
                                {loading ? "Resetting…" : "Reset password"}
                            </Button>
                        </form>
                    )}

                    {step === 3 && (
                        <div className="mt-6 space-y-4" data-testid="forgot-step-3">
                            <div className="flex items-center gap-2 text-primary">
                                <CheckCircle size={20} weight="duotone" />
                                <span className="font-medium">All set!</span>
                            </div>
                            <Link to="/login">
                                <Button className="w-full h-11" data-testid="go-to-login-btn">
                                    Go to sign in
                                </Button>
                            </Link>
                        </div>
                    )}

                    {message && (
                        <div
                            className="mt-4 text-xs text-primary/90 bg-primary/5 border border-primary/30 rounded-lg px-3 py-2"
                            data-testid="forgot-message"
                        >
                            {message}
                        </div>
                    )}
                    {error && (
                        <div
                            className="mt-4 text-xs text-destructive bg-destructive/10 border border-destructive/40 rounded-lg px-3 py-2"
                            data-testid="forgot-error"
                        >
                            {error}
                        </div>
                    )}

                    <div className="mt-6 text-center text-sm text-muted-foreground">
                        Remembered it?{" "}
                        <Link to="/login" className="text-primary hover:underline">
                            Sign in
                        </Link>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
