import React from "react";
import { motion } from "framer-motion";

/**
 * Circular confidence gauge (SVG).
 * @param {number} value 0-100
 * @param {"real"|"fake"} intent
 */
export default function ConfidenceGauge({ value = 0, intent = "real", size = 180 }) {
    const stroke = 12;
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const pct = Math.max(0, Math.min(100, value));
    const offset = c - (pct / 100) * c;
    const color = intent === "fake" ? "hsl(345 100% 58%)" : "hsl(186 100% 50%)";
    const label = intent === "fake" ? "FAKE" : "REAL";

    return (
        <div className="relative" style={{ width: size, height: size }} data-testid="confidence-gauge">
            <svg width={size} height={size}>
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    stroke="hsl(var(--muted))"
                    strokeWidth={stroke}
                    fill="none"
                    opacity="0.35"
                />
                <motion.circle
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    stroke={color}
                    strokeWidth={stroke}
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={c}
                    initial={{ strokeDashoffset: c }}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 0.9, ease: "easeOut" }}
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                    style={{ filter: `drop-shadow(0 0 12px ${color})` }}
                />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span
                    className="font-mono text-xs uppercase tracking-[0.3em]"
                    style={{ color }}
                    data-testid="gauge-label"
                >
                    {label}
                </span>
                <span className="font-heading text-4xl font-bold tabular-nums" data-testid="gauge-value">
                    {pct.toFixed(1)}%
                </span>
                <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                    confidence
                </span>
            </div>
        </div>
    );
}
