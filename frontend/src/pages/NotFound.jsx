import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldCheck, ArrowLeft } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
    return (
        <div className="min-h-screen bg-background text-foreground relative overflow-hidden flex items-center justify-center px-6">
            <div className="absolute inset-0 grid-backdrop opacity-30" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-destructive/10 blur-[140px] pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative text-center max-w-md"
                data-testid="not-found-page"
            >
                <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-destructive">
                    system anomaly
                </div>
                <div className="mt-3 font-heading text-8xl font-black tabular-nums text-primary/90">404</div>
                <h1 className="mt-2 font-heading text-2xl font-bold">Signal not found</h1>
                <p className="mt-3 text-sm text-muted-foreground">
                    The route you tried to scan has been flagged as non-existent by our sensors.
                </p>
                <div className="mt-8 flex items-center justify-center gap-2">
                    <Link to="/">
                        <Button variant="outline" data-testid="404-home-btn">
                            <ArrowLeft size={16} className="mr-1" />
                            Home
                        </Button>
                    </Link>
                    <Link to="/dashboard">
                        <Button data-testid="404-dashboard-btn">
                            <ShieldCheck size={16} className="mr-1" weight="duotone" />
                            Dashboard
                        </Button>
                    </Link>
                </div>
            </motion.div>
        </div>
    );
}
