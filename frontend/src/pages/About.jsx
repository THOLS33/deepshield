import React from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Detective, Eye, LockKey } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

export default function About() {
    return (
        <div className="min-h-screen bg-background text-foreground">
            <header className="sticky top-0 z-30 border-b border-border/60 bg-background/70 backdrop-blur-xl">
                <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2" data-testid="about-logo-link">
                        <ShieldCheck size={26} weight="duotone" className="text-primary" />
                        <span className="font-heading font-bold">
                            Deep<span className="text-primary">Shield</span>
                        </span>
                    </Link>
                    <Link to="/">
                        <Button variant="outline" size="sm" data-testid="about-back-btn">
                            Back
                        </Button>
                    </Link>
                </div>
            </header>

            <main className="max-w-3xl mx-auto px-6 py-16" data-testid="about-page">
                <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">about</div>
                <h1 className="mt-2 font-heading text-4xl lg:text-5xl font-bold tracking-tight">
                    Forensic AI for the misinformation era.
                </h1>
                <p className="mt-6 text-muted-foreground leading-relaxed">
                    DeepShield is a forensic-grade deepfake detection platform designed for analysts, newsrooms,
                    trust-and-safety teams, and platforms that need auditable verdicts on synthetic media. We
                    combine a vision-LLM analyst with pixel-level heuristics to catch modern GAN artifacts,
                    facial blending inconsistencies, lighting and texture anomalies.
                </p>

                <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                        { i: Detective, t: "Forensic", d: "Every artifact is explained with severity and reasoning." },
                        { i: Eye, t: "Transparent", d: "Region-level heatmaps show exactly where anomalies live." },
                        { i: LockKey, t: "Secure", d: "JWT auth, hashed passwords, brute-force lockout." },
                    ].map((x) => (
                        <div key={x.t} className="rounded-2xl border border-border/60 p-5 bg-card/40">
                            <x.i size={22} weight="duotone" className="text-primary" />
                            <div className="mt-3 font-heading font-semibold">{x.t}</div>
                            <div className="mt-1 text-xs text-muted-foreground">{x.d}</div>
                        </div>
                    ))}
                </div>

                <h2 className="mt-16 font-heading text-2xl font-bold">Under the hood</h2>
                <p className="mt-3 text-sm text-muted-foreground">
                    We use a hybrid approach: a multimodal vision LLM performs the primary artifact detection
                    (skin texture, GAN checkerboards, eye asymmetry, lighting/shadow mismatch), while a
                    Pillow/NumPy heuristic pass computes independent signals (variance, edge energy, color
                    balance) as corroborating evidence. Detected regions are rendered as a Grad-CAM style
                    overlay directly onto the source image.
                </p>
            </main>
        </div>
    );
}
