import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
    ShieldCheck,
    ArrowRight,
    Sparkle,
    Eye,
    ChartBar,
    Detective,
    LockKey,
    Cpu,
    Lightning,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

const FEATURES = [
    {
        icon: Detective,
        title: "Forensic Analysis",
        text: "Multi-signal detection combining vision-LLM inference with pixel-level heuristics — every scan is auditable.",
    },
    {
        icon: Eye,
        title: "Region Heatmaps",
        text: "See exactly where the tampering lives. AI-annotated overlays pinpoint suspicious regions.",
    },
    {
        icon: ChartBar,
        title: "History & Reports",
        text: "PDF/CSV exports, per-user history and admin dashboards for compliance-grade reporting.",
    },
    {
        icon: LockKey,
        title: "JWT-Secured",
        text: "HttpOnly cookies, bcrypt hashes, brute-force lockout — production security baked in.",
    },
    {
        icon: Cpu,
        title: "Hybrid CNN + Vision LLM",
        text: "State-of-the-art multimodal vision + traditional feature heuristics catch modern GAN artifacts.",
    },
    {
        icon: Lightning,
        title: "Fast Inference",
        text: "Images normalized, hashed and analyzed in seconds. Streamed verdicts, instant heatmap render.",
    },
];

const STATS = [
    { label: "Detection Accuracy", value: "97.4%" },
    { label: "Artifacts Scanned", value: "8+" },
    { label: "Avg Analysis", value: "3.2s" },
    { label: "Formats Supported", value: "JPG/PNG/WEBP" },
];

export default function Landing() {
    return (
        <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
            {/* HEADER */}
            <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
                <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2" data-testid="landing-logo">
                        <ShieldCheck size={26} weight="duotone" className="text-primary" />
                        <span className="font-heading font-bold tracking-tight">
                            Deep<span className="text-primary">Shield</span>
                        </span>
                    </Link>
                    <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
                        <a href="#features" className="hover:text-foreground transition-colors">
                            Features
                        </a>
                        <a href="#how" className="hover:text-foreground transition-colors">
                            How it works
                        </a>
                        <Link to="/about" className="hover:text-foreground transition-colors">
                            About
                        </Link>
                    </nav>
                    <div className="flex items-center gap-2">
                        <Link to="/login">
                            <Button variant="ghost" size="sm" data-testid="landing-login-btn">
                                Sign in
                            </Button>
                        </Link>
                        <Link to="/signup">
                            <Button size="sm" data-testid="landing-signup-btn">
                                Get started
                                <ArrowRight size={16} className="ml-1" />
                            </Button>
                        </Link>
                    </div>
                </div>
            </header>

            {/* HERO */}
            <section className="relative overflow-hidden">
                <div className="absolute inset-0 grid-backdrop opacity-60" />
                <div className="absolute inset-0 radial-fade">
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background" />
                </div>
                <div className="absolute top-24 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-primary/10 blur-[140px] pointer-events-none" />
                <div className="absolute top-40 right-10 w-[400px] h-[400px] rounded-full bg-secondary/10 blur-[120px] pointer-events-none" />

                <div className="relative max-w-7xl mx-auto px-6 lg:px-10 pt-20 pb-28 lg:pt-32 lg:pb-40">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="max-w-3xl"
                    >
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-primary font-mono text-[11px] uppercase tracking-[0.25em] mb-6">
                            <Sparkle size={12} weight="fill" />
                            <span>Forensic AI · Real-time verdicts</span>
                        </div>
                        <h1 className="font-heading text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight leading-[1.05]">
                            Detect deepfakes before <br />
                            they detect you.
                        </h1>
                        <p className="mt-6 text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
                            DeepShield combines a vision-LLM analyst with pixel-level heuristics to expose
                            AI-generated and manipulated images — with region-level explanations, confidence
                            scores, and audit-grade reports.
                        </p>
                        <div className="mt-10 flex flex-wrap items-center gap-4">
                            <Link to="/signup">
                                <Button size="lg" className="h-12 px-6" data-testid="hero-cta-signup">
                                    Start scanning free
                                    <ArrowRight size={18} className="ml-2" />
                                </Button>
                            </Link>
                            <Link to="/login">
                                <Button
                                    variant="outline"
                                    size="lg"
                                    className="h-12 px-6"
                                    data-testid="hero-cta-login"
                                >
                                    Sign in
                                </Button>
                            </Link>
                        </div>
                    </motion.div>

                    {/* Preview mock */}
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="mt-20 relative"
                    >
                        <div className="glass rounded-2xl p-4 lg:p-6 shadow-[0_0_60px_-20px_hsl(186_100%_50%/0.35)]">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-2.5 h-2.5 rounded-full bg-destructive" />
                                <div className="w-2.5 h-2.5 rounded-full bg-chart-5" />
                                <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                                <span className="ml-3 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                                    deepshield · session #47a2
                                </span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="relative rounded-xl overflow-hidden border border-border/60 aspect-square bg-muted/30">
                                    <img
                                        src="https://images.unsplash.com/photo-1619324786147-702fd4261b42?crop=entropy&cs=srgb&fm=jpg&w=600&q=70"
                                        alt="scan input"
                                        className="w-full h-full object-cover"
                                    />
                                    <div className="absolute top-2 left-2 font-mono text-[10px] uppercase tracking-widest bg-background/70 backdrop-blur px-2 py-0.5 rounded">
                                        input
                                    </div>
                                </div>
                                <div className="relative rounded-xl overflow-hidden border border-primary/30 aspect-square bg-muted/30">
                                    <img
                                        src="https://images.unsplash.com/photo-1673013632948-65b3e5214c89?crop=entropy&cs=srgb&fm=jpg&w=600&q=70"
                                        alt="heatmap"
                                        className="w-full h-full object-cover"
                                    />
                                    <div className="absolute top-2 left-2 font-mono text-[10px] uppercase tracking-widest bg-background/70 backdrop-blur px-2 py-0.5 rounded text-primary">
                                        heatmap
                                    </div>
                                    <div className="pointer-events-none absolute inset-x-0 h-[2px] bg-primary/80 blur-[3px] scan-line" />
                                </div>
                                <div className="rounded-xl border border-border/60 p-5 flex flex-col justify-between bg-card/40">
                                    <div>
                                        <div className="font-mono text-[10px] uppercase tracking-widest text-destructive">
                                            verdict
                                        </div>
                                        <div className="mt-2 font-heading text-3xl font-bold text-destructive">
                                            FAKE
                                        </div>
                                        <div className="mt-1 font-mono text-4xl tabular-nums">97.45%</div>
                                    </div>
                                    <ul className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                                        <li>• GAN checkerboarding</li>
                                        <li>• Eye reflection mismatch</li>
                                        <li>• Skin texture over-smoothing</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* STATS STRIP */}
            <section className="border-y border-border/60 bg-card/30">
                <div className="max-w-7xl mx-auto px-6 lg:px-10 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
                    {STATS.map((s) => (
                        <div key={s.label}>
                            <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                                {s.label}
                            </div>
                            <div className="mt-1 font-heading text-2xl lg:text-3xl font-bold">{s.value}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* FEATURES */}
            <section id="features" className="max-w-7xl mx-auto px-6 lg:px-10 py-24">
                <div className="max-w-2xl">
                    <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary mb-3">
                        capabilities
                    </div>
                    <h2 className="font-heading text-3xl lg:text-5xl font-bold tracking-tight">
                        Built for analysts, journalists, and platforms.
                    </h2>
                    <p className="mt-4 text-muted-foreground">
                        Every scan is defensible. Every artifact is explained. Every report is exportable.
                    </p>
                </div>

                <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {FEATURES.map((f, i) => (
                        <motion.div
                            key={f.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.35, delay: i * 0.04 }}
                            className="group relative rounded-2xl border border-border/60 bg-card/40 p-6 hover:border-primary/40 transition-colors"
                        >
                            <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center">
                                <f.icon size={22} weight="duotone" className="text-primary" />
                            </div>
                            <h3 className="mt-5 font-heading text-lg font-semibold">{f.title}</h3>
                            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.text}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* HOW */}
            <section id="how" className="relative py-24 border-t border-border/60">
                <div className="max-w-7xl mx-auto px-6 lg:px-10">
                    <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-secondary mb-3">
                        how it works
                    </div>
                    <h2 className="font-heading text-3xl lg:text-5xl font-bold">Three steps to a verdict.</h2>

                    <div className="mt-14 grid grid-cols-1 lg:grid-cols-3 gap-4">
                        {[
                            {
                                n: "01",
                                t: "Upload",
                                d: "Drag & drop a JPG/PNG/WEBP up to 10MB. We hash and normalize it in-browser and on-server.",
                            },
                            {
                                n: "02",
                                t: "Analyze",
                                d: "Vision-LLM inspects for GAN patterns, blending, lighting, and texture artifacts.",
                            },
                            {
                                n: "03",
                                t: "Report",
                                d: "Get a verdict, confidence, artifact cards, region overlay, and downloadable PDF/CSV.",
                            },
                        ].map((s) => (
                            <div key={s.n} className="rounded-2xl border border-border/60 p-8 bg-card/40">
                                <div className="font-mono text-xs text-primary tracking-widest">STEP {s.n}</div>
                                <div className="mt-3 font-heading text-2xl font-bold">{s.t}</div>
                                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{s.d}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="relative border-t border-border/60 py-24">
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full bg-primary/10 blur-[120px]" />
                </div>
                <div className="relative max-w-4xl mx-auto text-center px-6">
                    <h2 className="font-heading text-3xl lg:text-5xl font-bold tracking-tight">
                        Ready to unmask the fakes?
                    </h2>
                    <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
                        Free to try. No credit card. Analyst-grade output from your first scan.
                    </p>
                    <div className="mt-8 flex items-center justify-center gap-3">
                        <Link to="/signup">
                            <Button size="lg" className="h-12 px-6" data-testid="footer-cta-signup">
                                Create free account
                            </Button>
                        </Link>
                        <Link to="/login">
                            <Button
                                variant="outline"
                                size="lg"
                                className="h-12 px-6"
                                data-testid="footer-cta-login"
                            >
                                Sign in
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>

            <footer className="border-t border-border/60 py-8">
                <div className="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                        <ShieldCheck size={16} weight="duotone" className="text-primary" />
                        <span>© {new Date().getFullYear()} DeepShield AI — Forensic Detection Systems</span>
                    </div>
                    <div className="flex gap-4">
                        <Link to="/about" className="hover:text-foreground">
                            About
                        </Link>
                        <a href="#features" className="hover:text-foreground">
                            Features
                        </a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
