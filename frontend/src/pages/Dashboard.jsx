import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
    ChartPieSlice,
    Detective,
    ShieldCheck,
    ImagesSquare,
    Warning,
    ArrowRight,
    UploadSimple,
} from "@phosphor-icons/react";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from "chart.js";
import { Doughnut, Bar } from "react-chartjs-2";
import api from "@/lib/api";
import PageContainer from "@/components/PageContainer";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

function StatCard({ icon: Icon, label, value, tone = "primary", testId }) {
    const toneMap = {
        primary: "text-primary border-primary/30 bg-primary/5",
        destructive: "text-destructive border-destructive/30 bg-destructive/5",
        secondary: "text-secondary border-secondary/30 bg-secondary/5",
        muted: "text-foreground border-border/60 bg-card/40",
    };
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-border/60 bg-card/40 p-6 relative overflow-hidden"
            data-testid={testId}
        >
            <div className="flex items-center justify-between">
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${toneMap[tone]}`}>
                    <Icon size={20} weight="duotone" />
                </div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    {label}
                </span>
            </div>
            <div className="mt-4 font-heading text-4xl font-bold tabular-nums">{value}</div>
        </motion.div>
    );
}

export default function Dashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                const { data } = await api.get("/dashboard");
                if (mounted) setData(data);
            } catch {
                if (mounted) setData({ total_scans: 0, fake_count: 0, real_count: 0, avg_confidence: 0, recent: [], trend: [] });
            } finally {
                if (mounted) setLoading(false);
            }
        })();
        return () => {
            mounted = false;
        };
    }, []);

    const donutData = {
        labels: ["Real", "Fake"],
        datasets: [
            {
                data: [data?.real_count ?? 0, data?.fake_count ?? 0],
                backgroundColor: ["hsl(186 100% 50%)", "hsl(345 100% 58%)"],
                borderColor: "hsl(240 25% 2%)",
                borderWidth: 2,
                hoverOffset: 6,
            },
        ],
    };

    const barLabels = (data?.trend || []).map((d) => d.date.slice(5));
    const barData = {
        labels: barLabels,
        datasets: [
            {
                label: "Real",
                data: (data?.trend || []).map((d) => d.REAL),
                backgroundColor: "hsl(186 100% 50%)",
                borderRadius: 4,
                stack: "a",
            },
            {
                label: "Fake",
                data: (data?.trend || []).map((d) => d.FAKE),
                backgroundColor: "hsl(345 100% 58%)",
                borderRadius: 4,
                stack: "a",
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { labels: { color: "hsl(215 14% 65%)", font: { family: "Plus Jakarta Sans", size: 11 } } },
            tooltip: { backgroundColor: "hsl(240 25% 5%)", borderColor: "hsl(240 14% 14%)", borderWidth: 1 },
        },
        scales: {
            x: { ticks: { color: "hsl(215 14% 65%)", font: { size: 10, family: "JetBrains Mono" } }, grid: { color: "hsl(240 14% 14% / 0.5)" } },
            y: {
                ticks: { color: "hsl(215 14% 65%)", font: { size: 10, family: "JetBrains Mono" } },
                grid: { color: "hsl(240 14% 14% / 0.5)" },
                stacked: true,
                beginAtZero: true,
            },
        },
    };

    return (
        <PageContainer testId="dashboard-page">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">overview</div>
                    <h1 className="mt-1 font-heading text-3xl lg:text-4xl font-bold" data-testid="dashboard-title">
                        Detection Control Room
                    </h1>
                    <p className="text-sm text-muted-foreground mt-2">
                        Real-time metrics on your forensic scans.
                    </p>
                </div>
                <Link to="/upload">
                    <Button className="h-11" data-testid="dashboard-new-scan-btn">
                        <UploadSimple size={18} className="mr-2" weight="duotone" />
                        New scan
                    </Button>
                </Link>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[0, 1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-32 rounded-2xl" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard
                        icon={ImagesSquare}
                        label="Total Scans"
                        value={data.total_scans}
                        tone="muted"
                        testId="stat-total-scans"
                    />
                    <StatCard
                        icon={Warning}
                        label="Fake Detected"
                        value={data.fake_count}
                        tone="destructive"
                        testId="stat-fake"
                    />
                    <StatCard
                        icon={ShieldCheck}
                        label="Real Verified"
                        value={data.real_count}
                        tone="primary"
                        testId="stat-real"
                    />
                    <StatCard
                        icon={Detective}
                        label="Avg Confidence"
                        value={`${(data.avg_confidence || 0).toFixed(1)}%`}
                        tone="secondary"
                        testId="stat-avg-conf"
                    />
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
                <div className="lg:col-span-1 rounded-2xl border border-border/60 bg-card/40 p-6 h-[360px]">
                    <div className="flex items-center justify-between">
                        <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                            Real vs Fake
                        </div>
                        <ChartPieSlice size={16} className="text-primary" weight="duotone" />
                    </div>
                    <div className="h-[280px] mt-4" data-testid="dashboard-pie-chart">
                        <Doughnut data={donutData} options={{ ...chartOptions, cutout: "68%" }} />
                    </div>
                </div>

                <div className="lg:col-span-2 rounded-2xl border border-border/60 bg-card/40 p-6 h-[360px]">
                    <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                        Last 7 days
                    </div>
                    <div className="h-[280px] mt-4" data-testid="dashboard-bar-chart">
                        {barLabels.length > 0 ? (
                            <Bar data={barData} options={chartOptions} />
                        ) : (
                            <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
                                No activity yet. Run your first scan to see analytics.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-6 rounded-2xl border border-border/60 bg-card/40 p-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="font-heading text-lg font-bold">Recent Predictions</h2>
                    <Link to="/history" className="text-xs text-primary hover:underline font-mono uppercase tracking-widest">
                        View all <ArrowRight size={12} className="inline" />
                    </Link>
                </div>
                {loading ? (
                    <Skeleton className="h-24 rounded-lg" />
                ) : data.recent.length === 0 ? (
                    <div className="text-sm text-muted-foreground text-center py-8" data-testid="dashboard-empty-recent">
                        No predictions yet. Head to <Link to="/upload" className="text-primary">Scan Image</Link> to get started.
                    </div>
                ) : (
                    <div className="divide-y divide-border/60" data-testid="dashboard-recent-list">
                        {data.recent.map((r) => (
                            <div
                                key={r.id}
                                className="flex items-center justify-between py-3"
                                data-testid={`recent-item-${r.id}`}
                            >
                                <div className="min-w-0">
                                    <div className="font-medium truncate">{r.image_name}</div>
                                    <div className="text-xs text-muted-foreground font-mono">
                                        {new Date(r.created_at).toLocaleString()}
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span
                                        className={`px-2.5 py-1 rounded-full text-xs font-mono uppercase tracking-widest border ${
                                            r.prediction === "FAKE"
                                                ? "text-destructive border-destructive/40 bg-destructive/10"
                                                : "text-primary border-primary/40 bg-primary/10"
                                        }`}
                                    >
                                        {r.prediction}
                                    </span>
                                    <span className="font-mono text-sm tabular-nums w-16 text-right">
                                        {r.confidence}%
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </PageContainer>
    );
}
