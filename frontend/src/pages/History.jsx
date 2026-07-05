import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
    Trash,
    FileArrowDown,
    FilePdf,
    FileCsv,
    ShieldCheck,
    Warning,
    ClockCounterClockwise,
    X,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import api, { API } from "@/lib/api";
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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import ConfidenceGauge from "@/components/ConfidenceGauge";

export default function History() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [detail, setDetail] = useState(null);
    const [showHeatmap, setShowHeatmap] = useState(true);

    const fetchAll = async () => {
        setLoading(true);
        try {
            const { data } = await api.get("/history");
            setItems(data);
        } catch (e) {
            toast.error("Failed to load history");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAll();
    }, []);

    const remove = async (id) => {
        try {
            await api.delete(`/history/${id}`);
            setItems((it) => it.filter((x) => x.id !== id));
            toast.success("Deleted");
        } catch {
            toast.error("Delete failed");
        }
    };

    const openDetail = async (id) => {
        try {
            const { data } = await api.get(`/history/${id}`);
            setDetail(data);
            setShowHeatmap(true);
        } catch {
            toast.error("Could not load item");
        }
    };

    const download = async (type) => {
        try {
            const res = await fetch(`${API}/download/${type}`, { credentials: "include" });
            if (!res.ok) throw new Error(await res.text());
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `deepshield_history.${type}`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (e) {
            toast.error("Download failed");
        }
    };

    return (
        <PageContainer testId="history-page">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                <div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">audit trail</div>
                    <h1 className="mt-1 font-heading text-3xl lg:text-4xl font-bold">Scan History</h1>
                    <p className="text-sm text-muted-foreground mt-2">
                        Every prediction stored. Deletable. Exportable.
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => download("csv")} data-testid="download-csv-btn">
                        <FileCsv size={16} className="mr-2" weight="duotone" /> CSV
                    </Button>
                    <Button variant="outline" onClick={() => download("pdf")} data-testid="download-pdf-btn">
                        <FilePdf size={16} className="mr-2" weight="duotone" /> PDF
                    </Button>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[0, 1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-56 rounded-2xl" />
                    ))}
                </div>
            ) : items.length === 0 ? (
                <div
                    className="rounded-2xl border border-border/60 bg-card/40 p-12 text-center"
                    data-testid="history-empty"
                >
                    <ClockCounterClockwise size={40} weight="duotone" className="text-muted-foreground mx-auto" />
                    <div className="mt-3 font-heading text-xl">No history yet</div>
                    <div className="mt-2 text-sm text-muted-foreground">
                        Once you scan an image, it will appear here.
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="history-grid">
                    {items.map((it) => (
                        <motion.div
                            key={it.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="group rounded-2xl border border-border/60 bg-card/40 overflow-hidden hover:border-primary/40 transition-colors"
                            data-testid={`history-card-${it.id}`}
                        >
                            <button
                                onClick={() => openDetail(it.id)}
                                className="w-full aspect-video overflow-hidden bg-muted/40 text-left"
                                data-testid={`history-open-${it.id}`}
                            >
                                <img
                                    src={it.image_data_url || it.heatmap_data_url}
                                    alt={it.image_name}
                                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                                />
                            </button>
                            <div className="p-4">
                                <div className="flex items-center justify-between">
                                    <span
                                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-widest border ${
                                            it.prediction === "FAKE"
                                                ? "text-destructive border-destructive/40 bg-destructive/10"
                                                : "text-primary border-primary/40 bg-primary/10"
                                        }`}
                                    >
                                        {it.prediction === "FAKE" ? <Warning size={10} className="inline mr-1" /> : <ShieldCheck size={10} className="inline mr-1" />}
                                        {it.prediction}
                                    </span>
                                    <span className="font-mono text-sm tabular-nums">{it.confidence}%</span>
                                </div>
                                <div className="mt-2 truncate font-medium text-sm">{it.image_name}</div>
                                <div className="text-xs text-muted-foreground font-mono">
                                    {new Date(it.created_at).toLocaleString()}
                                </div>
                                <div className="mt-3 flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="flex-1"
                                        onClick={() => openDetail(it.id)}
                                        data-testid={`history-view-${it.id}`}
                                    >
                                        View
                                    </Button>
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="text-destructive border-destructive/40"
                                                data-testid={`history-delete-${it.id}`}
                                            >
                                                <Trash size={14} />
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>Delete this scan?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    This action cannot be undone.
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel data-testid={`history-delete-cancel-${it.id}`}>
                                                    Cancel
                                                </AlertDialogCancel>
                                                <AlertDialogAction
                                                    onClick={() => remove(it.id)}
                                                    className="bg-destructive text-destructive-foreground"
                                                    data-testid={`history-delete-confirm-${it.id}`}
                                                >
                                                    Delete
                                                </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
                <DialogContent className="max-w-3xl">
                    <DialogHeader>
                        <DialogTitle data-testid="detail-title">{detail?.image_name}</DialogTitle>
                        <DialogDescription>
                            {detail?.created_at && new Date(detail.created_at).toLocaleString()}
                        </DialogDescription>
                    </DialogHeader>
                    {detail && (
                        <div className="space-y-4">
                            <div className="relative rounded-xl overflow-hidden bg-black/30">
                                <img
                                    src={showHeatmap && detail.heatmap_data_url ? detail.heatmap_data_url : detail.image_data_url}
                                    alt={detail.image_name}
                                    className="w-full max-h-[420px] object-contain"
                                    data-testid="detail-image"
                                />
                                {detail.heatmap_data_url && (
                                    <button
                                        onClick={() => setShowHeatmap((s) => !s)}
                                        className="absolute top-2 left-2 px-2.5 py-1 rounded-md bg-background/70 backdrop-blur font-mono text-[10px] uppercase tracking-widest border border-border/70"
                                        data-testid="detail-toggle-heatmap"
                                    >
                                        {showHeatmap ? "Original" : "Heatmap"}
                                    </button>
                                )}
                            </div>
                            <div className="flex items-center gap-6">
                                <ConfidenceGauge
                                    value={detail.confidence}
                                    intent={detail.prediction === "FAKE" ? "fake" : "real"}
                                    size={140}
                                />
                                <div className="min-w-0">
                                    <div
                                        className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-widest border ${
                                            detail.prediction === "FAKE"
                                                ? "text-destructive border-destructive/40 bg-destructive/10"
                                                : "text-primary border-primary/40 bg-primary/10"
                                        }`}
                                    >
                                        {detail.prediction}
                                    </div>
                                    <p className="mt-2 text-sm">{detail.summary}</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {(detail.artifacts || []).map((a, i) => (
                                    <div key={i} className="rounded-lg border border-border/60 p-3 text-xs">
                                        <div className="font-heading font-semibold capitalize">
                                            {String(a.type).replaceAll("_", " ")}
                                        </div>
                                        <div className="text-muted-foreground mt-1">{a.description}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </PageContainer>
    );
}
