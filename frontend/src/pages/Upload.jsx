import React, { useCallback, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    UploadSimple,
    ImageSquare,
    Trash,
    ShieldCheck,
    Warning,
    Detective,
    Sparkle,
    ArrowsClockwise,
    FileArrowDown,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import api from "@/lib/api";
import PageContainer from "@/components/PageContainer";
import { Button } from "@/components/ui/button";
import ConfidenceGauge from "@/components/ConfidenceGauge";

const ACCEPT = ["image/jpeg", "image/png", "image/jpg", "image/webp"];
const MAX_SIZE = 10 * 1024 * 1024;

export default function Upload() {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState("");
    const [drag, setDrag] = useState(false);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [showHeatmap, setShowHeatmap] = useState(true);
    const inputRef = useRef(null);

    const chooseFile = useCallback((f) => {
        if (!f) return;
        if (!ACCEPT.includes(f.type)) {
            toast.error("Only JPG, JPEG, PNG or WEBP allowed");
            return;
        }
        if (f.size > MAX_SIZE) {
            toast.error("File exceeds 10MB");
            return;
        }
        setFile(f);
        setResult(null);
        const reader = new FileReader();
        reader.onload = (e) => setPreview(e.target.result);
        reader.readAsDataURL(f);
    }, []);

    const onDrop = (e) => {
        e.preventDefault();
        setDrag(false);
        const f = e.dataTransfer.files?.[0];
        chooseFile(f);
    };

    const scan = async () => {
        if (!file) return;
        setLoading(true);
        setResult(null);
        try {
            const fd = new FormData();
            fd.append("file", file);
            const { data } = await api.post("/predict", fd, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            setResult(data);
            toast.success(`Verdict: ${data.prediction} (${data.confidence}%)`);
        } catch (e) {
            toast.error(e.response?.data?.detail || "Analysis failed");
        } finally {
            setLoading(false);
        }
    };

    const reset = () => {
        setFile(null);
        setPreview("");
        setResult(null);
        if (inputRef.current) inputRef.current.value = "";
    };

    return (
        <PageContainer testId="upload-page">
            <div className="mb-8">
                <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">forensic scan</div>
                <h1 className="mt-1 font-heading text-3xl lg:text-4xl font-bold">Scan an image</h1>
                <p className="text-sm text-muted-foreground mt-2">
                    Drag & drop or select an image. Max 10MB. Supported: JPG, PNG, WEBP.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* LEFT: dropzone / preview */}
                <div>
                    <div
                        onDragOver={(e) => {
                            e.preventDefault();
                            setDrag(true);
                        }}
                        onDragLeave={() => setDrag(false)}
                        onDrop={onDrop}
                        onClick={() => !preview && inputRef.current?.click()}
                        className={`relative rounded-2xl border-2 border-dashed transition-colors overflow-hidden ${
                            drag
                                ? "border-primary bg-primary/5"
                                : preview
                                ? "border-border/70 bg-card/40"
                                : "border-border/60 bg-card/30 hover:border-primary/50 cursor-pointer"
                        }`}
                        style={{ minHeight: 380 }}
                        data-testid="upload-dropzone"
                    >
                        <input
                            ref={inputRef}
                            type="file"
                            accept={ACCEPT.join(",")}
                            className="hidden"
                            onChange={(e) => chooseFile(e.target.files?.[0])}
                            data-testid="upload-file-input"
                        />

                        {!preview && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                                <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/30 flex items-center justify-center">
                                    <UploadSimple size={28} weight="duotone" className="text-primary" />
                                </div>
                                <div className="mt-5 font-heading text-xl font-semibold">
                                    Drop an image here
                                </div>
                                <div className="text-sm text-muted-foreground mt-1">
                                    or click to browse
                                </div>
                                <div className="mt-6 font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
                                    JPG · PNG · WEBP · ≤ 10 MB
                                </div>
                            </div>
                        )}

                        {preview && (
                            <div className="relative">
                                <img
                                    src={showHeatmap && result?.heatmap_data_url ? result.heatmap_data_url : preview}
                                    alt="preview"
                                    className="w-full max-h-[520px] object-contain bg-black/40"
                                    data-testid="preview-image"
                                />
                                {loading && (
                                    <div className="pointer-events-none absolute inset-x-0 h-1 bg-primary/90 blur-[3px] scan-line" />
                                )}
                                <div className="absolute top-2 left-2 flex gap-2">
                                    {result?.heatmap_data_url && (
                                        <button
                                            onClick={() => setShowHeatmap((s) => !s)}
                                            className="px-2.5 py-1 rounded-md bg-background/70 backdrop-blur font-mono text-[10px] uppercase tracking-widest border border-border/70"
                                            data-testid="toggle-heatmap-btn"
                                        >
                                            {showHeatmap ? "Original" : "Heatmap"}
                                        </button>
                                    )}
                                </div>
                                <div className="absolute top-2 right-2 flex gap-2">
                                    <button
                                        onClick={reset}
                                        className="px-2.5 py-1 rounded-md bg-background/70 backdrop-blur font-mono text-[10px] uppercase tracking-widest border border-border/70 text-destructive"
                                        data-testid="clear-image-btn"
                                    >
                                        <Trash size={12} className="inline mr-1" /> Clear
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="mt-4 flex gap-2">
                        <Button
                            onClick={scan}
                            disabled={!file || loading}
                            className="flex-1 h-12"
                            data-testid="scan-btn"
                        >
                            {loading ? (
                                <>
                                    <ArrowsClockwise size={18} className="mr-2 animate-spin" />
                                    Analyzing…
                                </>
                            ) : (
                                <>
                                    <Sparkle size={18} className="mr-2" weight="fill" />
                                    Run detection
                                </>
                            )}
                        </Button>
                        {!preview && (
                            <Button
                                variant="outline"
                                onClick={() => inputRef.current?.click()}
                                className="h-12"
                                data-testid="choose-file-btn"
                            >
                                <ImageSquare size={18} className="mr-2" weight="duotone" />
                                Browse
                            </Button>
                        )}
                    </div>
                </div>

                {/* RIGHT: result */}
                <div>
                    <AnimatePresence mode="wait">
                        {!result && !loading && (
                            <motion.div
                                key="idle"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="rounded-2xl border border-border/60 bg-card/30 p-10 text-center h-full min-h-[380px] flex flex-col items-center justify-center"
                                data-testid="result-idle"
                            >
                                <Detective size={40} weight="duotone" className="text-primary" />
                                <div className="mt-4 font-heading text-xl font-semibold">Awaiting scan</div>
                                <p className="mt-2 text-sm text-muted-foreground max-w-xs">
                                    Upload an image and hit <span className="text-primary">Run detection</span>{" "}
                                    to see the AI verdict here.
                                </p>
                            </motion.div>
                        )}

                        {loading && (
                            <motion.div
                                key="loading"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="rounded-2xl border border-primary/30 bg-primary/5 p-10 text-center h-full min-h-[380px] flex flex-col items-center justify-center"
                                data-testid="result-loading"
                            >
                                <div className="relative w-16 h-16">
                                    <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
                                    <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                                </div>
                                <div className="mt-6 font-mono text-xs uppercase tracking-[0.3em] text-primary">
                                    forensic pipeline active
                                </div>
                                <div className="mt-2 text-sm text-muted-foreground">
                                    Extracting features · Cross-checking artifacts…
                                </div>
                            </motion.div>
                        )}

                        {result && (
                            <motion.div
                                key="result"
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                className="space-y-4"
                                data-testid="result-verdict"
                            >
                                <div className="rounded-2xl border border-border/60 bg-card/40 p-6">
                                    <div className="flex items-center gap-6">
                                        <ConfidenceGauge
                                            value={result.confidence}
                                            intent={result.prediction === "FAKE" ? "fake" : "real"}
                                        />
                                        <div className="min-w-0">
                                            <div
                                                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono uppercase tracking-widest border ${
                                                    result.prediction === "FAKE"
                                                        ? "text-destructive border-destructive/40 bg-destructive/10"
                                                        : "text-primary border-primary/40 bg-primary/10"
                                                }`}
                                                data-testid="verdict-badge"
                                            >
                                                {result.prediction === "FAKE" ? (
                                                    <Warning size={12} weight="fill" />
                                                ) : (
                                                    <ShieldCheck size={12} weight="fill" />
                                                )}
                                                {result.prediction === "FAKE" ? "Deepfake detected" : "Authentic"}
                                            </div>
                                            <h3 className="mt-2 font-heading text-2xl font-bold" data-testid="verdict-summary">
                                                {result.summary || (result.prediction === "FAKE"
                                                    ? "Multiple synthesis artifacts identified."
                                                    : "No significant manipulation detected.")}
                                            </h3>
                                            <div className="mt-3 text-xs font-mono text-muted-foreground break-all">
                                                hash: {result.image_hash?.slice(0, 24)}…
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-border/60 bg-card/40 p-6">
                                    <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                                        Detected artifacts
                                    </div>
                                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {(result.artifacts || []).map((a, i) => (
                                            <div
                                                key={i}
                                                className={`rounded-xl border p-3 text-sm ${
                                                    a.severity === "high"
                                                        ? "border-destructive/40 bg-destructive/5"
                                                        : a.severity === "medium"
                                                        ? "border-chart-5/40 bg-chart-5/5"
                                                        : "border-border/60 bg-muted/30"
                                                }`}
                                                data-testid={`artifact-card-${i}`}
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="font-heading font-semibold capitalize">
                                                        {String(a.type).replaceAll("_", " ")}
                                                    </span>
                                                    <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                                                        {a.severity}
                                                    </span>
                                                </div>
                                                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                                                    {a.description}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-border/60 bg-card/40 p-6">
                                    <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                                        Signals
                                    </div>
                                    <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                                        {Object.entries(result.heuristics || {}).map(([k, v]) => (
                                            <div key={k} className="rounded-lg bg-muted/30 p-2">
                                                <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                                                    {k}
                                                </div>
                                                <div className="mt-1 font-mono">{String(v)}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </PageContainer>
    );
}
