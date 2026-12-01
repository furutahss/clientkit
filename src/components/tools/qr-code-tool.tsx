"use client";

import * as React from "react";
import { AlertTriangle, CheckCircle2, Download, ImagePlus, ImageUp, Loader2, RefreshCw, ShieldCheck, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { ToolActions } from "@/components/tools/tool-actions";
import { contrastRatio, parseHex, relativeLuminance } from "@/lib/color";
import { downloadBytes } from "@/lib/download";
import { convertImage, loadImageFromFile } from "@/lib/image-convert";
import {
  decodeQrFromImage,
  generateQrMatrix,
  renderQrToCanvas,
  renderQrToSvg,
  type ErrorCorrectionLevel,
  type QrGradient,
  type QrMatrix,
  type QrShape,
} from "@/lib/qr-code";
import { getDictionary } from "@/i18n/dictionaries";
import { useLocale } from "@/i18n/use-locale";
import { takePendingToolFile } from "@/lib/pending-tool-file";
import { cn, formatTemplate } from "@/lib/utils";

type Tab = "generate" | "read";

const LEVELS: ErrorCorrectionLevel[] = ["L", "M", "Q", "H"];
const SHAPES: QrShape[] = ["square", "rounded", "circle"];
const GRADIENTS = ["none", "linear", "radial"] as const;

/** ロゴを埋め込むときの最大辺（大きな写真でSVGが重くならないよう縮小する） */
const MAX_LOGO_SIZE = 1024;

type Preset = {
  id: "classic" | "rounded" | "dots" | "sunset" | "ocean";
  foreground: string;
  background: string;
  eyeColor: string;
  moduleShape: QrShape;
  eyeShape: QrShape;
  gradient: QrGradient | null;
};

const PRESETS: Preset[] = [
  { id: "classic", foreground: "#000000", background: "#ffffff", eyeColor: "#000000", moduleShape: "square", eyeShape: "square", gradient: null },
  { id: "rounded", foreground: "#1f2937", background: "#ffffff", eyeColor: "#1f2937", moduleShape: "rounded", eyeShape: "rounded", gradient: null },
  { id: "dots", foreground: "#1e3a8a", background: "#ffffff", eyeColor: "#1e3a8a", moduleShape: "circle", eyeShape: "circle", gradient: null },
  { id: "sunset", foreground: "#7c3aed", background: "#ffffff", eyeColor: "#7c3aed", moduleShape: "rounded", eyeShape: "circle", gradient: { type: "linear", color: "#db2777" } },
  { id: "ocean", foreground: "#0f766e", background: "#f0fdfa", eyeColor: "#115e59", moduleShape: "circle", eyeShape: "rounded", gradient: { type: "radial", color: "#0369a1" } },
];

function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** これ未満のコントラスト比だと読み取りにくくなる旨を表示する */
const MIN_CONTRAST = 3;

type ReadState =
  | { status: "idle" }
  | { status: "reading"; objectUrl: string; name: string }
  | { status: "done"; objectUrl: string; name: string; text: string | null };

export function QrCodeTool() {
  const locale = useLocale();
  const dict = React.useMemo(() => getDictionary(locale).tools.qrCode, [locale]);

  const [tab, setTab] = React.useState<Tab>("generate");
  const [text, setText] = React.useState("https://clientkit.dev");
  const [level, setLevel] = React.useState<ErrorCorrectionLevel>("M");
  const [size, setSize] = React.useState(512);
  const [margin, setMargin] = React.useState(4);
  const [foreground, setForeground] = React.useState("#000000");
  const [background, setBackground] = React.useState("#ffffff");
  const [eyeColor, setEyeColor] = React.useState("#000000");
  const [moduleShape, setModuleShape] = React.useState<QrShape>("square");
  const [eyeShape, setEyeShape] = React.useState<QrShape>("square");
  const [gradientType, setGradientType] = React.useState<(typeof GRADIENTS)[number]>("none");
  const [gradientColor, setGradientColor] = React.useState("#db2777");
  const [logoFrame, setLogoFrame] = React.useState<QrShape | "none">("none");
  const [logo, setLogo] = React.useState<{ image: HTMLImageElement; dataUrl: string; name: string } | null>(null);
  const [logoScale, setLogoScale] = React.useState(0.2);
  const [logoError, setLogoError] = React.useState<string | null>(null);
  /** 生成した画像を実際に読み取れたか（null は未確認） */
  const [scannable, setScannable] = React.useState<boolean | null>(null);
  const logoInputRef = React.useRef<HTMLInputElement>(null);
  const [matrix, setMatrix] = React.useState<QrMatrix | null>(null);
  const [generateError, setGenerateError] = React.useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);

  const [readState, setReadState] = React.useState<ReadState>({ status: "idle" });
  const [readError, setReadError] = React.useState<string | null>(null);
  const [isDragActive, setIsDragActive] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const readUrlRef = React.useRef<string | null>(null);

  const deferredText = React.useDeferredValue(text);

  React.useEffect(() => {
    if (!deferredText) {
      const timer = window.setTimeout(() => {
        setMatrix(null);
        setGenerateError(null);
      }, 0);
      return () => window.clearTimeout(timer);
    }
    let cancelled = false;
    generateQrMatrix(deferredText, level)
      .then((result) => {
        if (cancelled) return;
        if (result.ok) {
          setMatrix(result.matrix);
          setGenerateError(null);
        } else {
          setMatrix(null);
          setGenerateError(result.error === "too-long" ? dict.tooLong : dict.generateError);
        }
      })
      .catch(() => {
        if (!cancelled) setGenerateError(dict.generateError);
      });
    return () => {
      cancelled = true;
    };
  }, [deferredText, level, dict]);

  const renderOptions = React.useMemo(
    () => ({
      pixelSize: size,
      margin,
      foreground,
      background,
      eyeColor,
      moduleShape,
      eyeShape,
      logo: logo && { image: logo.image, dataUrl: logo.dataUrl, scale: logoScale, frame: logoFrame },
      gradient: gradientType === "none" ? null : { type: gradientType, color: gradientColor },
    }),
    [size, margin, foreground, background, eyeColor, moduleShape, eyeShape, logo, logoScale, logoFrame, gradientType, gradientColor]
  );

  React.useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      setScannable(null);
      if (!matrix) {
        setPreviewUrl(null);
        return;
      }
      const url = renderQrToCanvas(matrix, renderOptions).toDataURL("image/png");
      setPreviewUrl(url);
      // デザインやロゴで読み取れなくなっていないか、生成した画像を実際に読み取って確かめる
      const image = new Image();
      image.src = url;
      image
        .decode()
        .then(() => decodeQrFromImage(image))
        .then((result) => {
          if (!cancelled) setScannable(result.ok);
        })
        .catch(() => {});
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [matrix, renderOptions]);

  const contrast = React.useMemo(() => {
    const bg = parseHex(background);
    const colors = [foreground, eyeColor, ...(gradientType === "none" ? [] : [gradientColor])].map(parseHex);
    if (!bg || colors.some((c) => !c)) return null;
    return {
      ratio: Math.min(...colors.map((c) => contrastRatio(c!, bg))),
      inverted: colors.some((c) => relativeLuminance(c!) > relativeLuminance(bg)),
    };
  }, [foreground, background, eyeColor, gradientType, gradientColor]);

  function applyPreset(preset: Preset) {
    setForeground(preset.foreground);
    setBackground(preset.background);
    setEyeColor(preset.eyeColor);
    setModuleShape(preset.moduleShape);
    setEyeShape(preset.eyeShape);
    setGradientType(preset.gradient?.type ?? "none");
    if (preset.gradient) setGradientColor(preset.gradient.color);
  }

  async function handleLogoFile(file: File) {
    if (!file.type.startsWith("image/")) {
      setLogoError(dict.invalidFileType);
      return;
    }
    try {
      const loaded = await loadImageFromFile(file);
      URL.revokeObjectURL(loaded.objectUrl);
      const { naturalWidth: w, naturalHeight: h } = loaded.image;
      const ratio = MAX_LOGO_SIZE / Math.max(w, h);
      // ベクター画像はそのまま、大きな画像は縮小してから SVG へ埋め込めるよう data URL にする
      const blob =
        file.type !== "image/svg+xml" && ratio < 1
          ? await convertImage(loaded.image, { format: "image/png", quality: 100, width: w * ratio, height: h * ratio })
          : file;
      const dataUrl = await readAsDataUrl(blob);
      const image = new Image();
      image.src = dataUrl;
      await image.decode();
      setLogo({ image, dataUrl, name: file.name });
      setLogoError(null);
      // ロゴで隠れた部分は誤り訂正で補うため、最も強いレベルにする
      setLevel("H");
    } catch {
      setLogoError(dict.loadError);
    }
  }

  const handleReadFile = React.useCallback(
    async (file: File) => {
      setTab("read");
      if (!file.type.startsWith("image/")) {
        setReadError(dict.invalidFileType);
        return;
      }
      setReadError(null);
      try {
        const { image, objectUrl } = await loadImageFromFile(file);
        if (readUrlRef.current) URL.revokeObjectURL(readUrlRef.current);
        readUrlRef.current = objectUrl;
        setReadState({ status: "reading", objectUrl, name: file.name });
        const result = await decodeQrFromImage(image);
        setReadState({ status: "done", objectUrl, name: file.name, text: result.ok ? result.text : null });
      } catch {
        setReadError(dict.loadError);
      }
    },
    [dict]
  );

  React.useEffect(() => {
    const pending = takePendingToolFile("qr-code");
    if (!pending) return;
    const timer = window.setTimeout(() => {
      void handleReadFile(pending);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [handleReadFile]);

  // 読み取りタブでは、クリップボードから画像を貼り付けて読み取れるようにする
  React.useEffect(() => {
    if (tab !== "read") return;
    function handlePaste(e: ClipboardEvent) {
      const item = Array.from(e.clipboardData?.items ?? []).find((entry) => entry.type.startsWith("image/"));
      const file = item?.getAsFile();
      if (file) {
        e.preventDefault();
        void handleReadFile(file);
      }
    }
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [tab, handleReadFile]);

  React.useEffect(() => {
    return () => {
      if (readUrlRef.current) URL.revokeObjectURL(readUrlRef.current);
    };
  }, []);

  function handleDownloadPng() {
    if (!matrix) return;
    renderQrToCanvas(matrix, renderOptions).toBlob((blob) => {
      if (blob) downloadBytes(blob, "qrcode.png", "image/png");
    }, "image/png");
  }

  function handleDownloadSvg() {
    if (!matrix) return;
    const svg = renderQrToSvg(matrix, renderOptions);
    downloadBytes(new TextEncoder().encode(svg), "qrcode.svg", "image/svg+xml");
  }

  function handleResetRead() {
    if (readUrlRef.current) URL.revokeObjectURL(readUrlRef.current);
    readUrlRef.current = null;
    setReadState({ status: "idle" });
    setReadError(null);
  }

  const TABS: { value: Tab; label: string }[] = [
    { value: "generate", label: dict.tabGenerate },
    { value: "read", label: dict.tabRead },
  ];

  const decodedText = readState.status === "done" ? readState.text : null;
  const isUrl = decodedText !== null && /^https?:\/\//i.test(decodedText);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start gap-2 rounded-md border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        <span>{dict.safetyNote}</span>
      </div>

      <div className="inline-flex w-fit rounded-md border p-1">
        {TABS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setTab(item.value)}
            className={cn(
              "rounded-sm px-3 py-1.5 text-sm font-medium transition-colors",
              tab === item.value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "generate" ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label htmlFor="qr-text" className="text-sm font-medium">
                {dict.textLabel}
              </label>
              <Textarea
                id="qr-text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={dict.textPlaceholder}
                className="min-h-28"
              />
              <div className="flex items-center justify-between gap-2">
                <ToolActions onClear={() => setText("")} clearDisabled={!text} />
                <span className="text-xs text-muted-foreground tabular-nums">
                  {formatTemplate(dict.byteCount, { count: new TextEncoder().encode(text).length })}
                </span>
              </div>
              {generateError && <p className="text-sm text-destructive">{generateError}</p>}
            </div>

            <div className="flex flex-col gap-4 rounded-lg border p-4">
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium">{dict.levelLabel}</span>
                <Select value={level} onValueChange={(value) => setLevel(value as ErrorCorrectionLevel)}>
                  <SelectTrigger className="w-full" aria-label={dict.levelLabel}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LEVELS.map((item) => (
                      <SelectItem key={item} value={item}>
                        {dict.levels[item]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{dict.sizeLabel}</span>
                  <span className="text-sm text-muted-foreground tabular-nums">
                    {size} × {size} px
                  </span>
                </div>
                <Slider value={[size]} onValueChange={([value]) => setSize(value)} min={128} max={2048} step={32} aria-label={dict.sizeLabel} />
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{dict.marginLabel}</span>
                  <span className="text-sm text-muted-foreground tabular-nums">{margin}</span>
                </div>
                <Slider value={[margin]} onValueChange={([value]) => setMargin(value)} min={0} max={10} step={1} aria-label={dict.marginLabel} />
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium">{dict.presetLabel}</span>
                <div className="flex flex-wrap gap-2">
                  {PRESETS.map((preset) => (
                    <Button key={preset.id} type="button" variant="outline" size="sm" onClick={() => applyPreset(preset)}>
                      <span
                        aria-hidden="true"
                        className="size-3.5 rounded-full border"
                        style={{
                          background: preset.gradient
                            ? `linear-gradient(135deg, ${preset.foreground}, ${preset.gradient.color})`
                            : preset.foreground,
                        }}
                      />
                      {dict.presets[preset.id]}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap gap-6">
                <label className="flex items-center gap-2 text-sm">
                  {dict.foregroundLabel}
                  <input
                    type="color"
                    value={foreground}
                    onChange={(e) => {
                      // 目の色を個別に変えていなければ、前景色に合わせて変える
                      if (eyeColor === foreground) setEyeColor(e.target.value);
                      setForeground(e.target.value);
                    }}
                    className="h-7 w-10 cursor-pointer rounded border bg-transparent"
                  />
                </label>
                <label className="flex items-center gap-2 text-sm">
                  {dict.backgroundLabel}
                  <input
                    type="color"
                    value={background}
                    onChange={(e) => setBackground(e.target.value)}
                    className="h-7 w-10 cursor-pointer rounded border bg-transparent"
                  />
                </label>
                <label className="flex items-center gap-2 text-sm">
                  {dict.eyeColorLabel}
                  <input
                    type="color"
                    value={eyeColor}
                    onChange={(e) => setEyeColor(e.target.value)}
                    className="h-7 w-10 cursor-pointer rounded border bg-transparent"
                  />
                </label>
              </div>
              <div className="flex flex-wrap items-end gap-4">
                <div className="flex flex-col gap-1.5">
                  <span className="text-sm font-medium">{dict.gradientLabel}</span>
                  <Select value={gradientType} onValueChange={(value) => setGradientType(value as (typeof GRADIENTS)[number])}>
                    <SelectTrigger className="w-44" aria-label={dict.gradientLabel}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {GRADIENTS.map((item) => (
                        <SelectItem key={item} value={item}>
                          {dict.gradients[item]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {gradientType !== "none" && (
                  <label className="flex h-9 items-center gap-2 text-sm">
                    {dict.gradientColorLabel}
                    <input
                      type="color"
                      value={gradientColor}
                      onChange={(e) => setGradientColor(e.target.value)}
                      className="h-7 w-10 cursor-pointer rounded border bg-transparent"
                    />
                  </label>
                )}
              </div>
              {contrast && (contrast.ratio < MIN_CONTRAST || contrast.inverted) && (
                <p className="flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
                  <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                  {contrast.inverted ? dict.invertedWarning : dict.lowContrastWarning}
                </p>
              )}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  { label: dict.moduleShapeLabel, value: moduleShape, onChange: setModuleShape },
                  { label: dict.eyeShapeLabel, value: eyeShape, onChange: setEyeShape },
                ].map((item) => (
                  <div key={item.label} className="flex flex-col gap-1.5">
                    <span className="text-sm font-medium">{item.label}</span>
                    <Select value={item.value} onValueChange={(value) => item.onChange(value as QrShape)}>
                      <SelectTrigger className="w-full" aria-label={item.label}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SHAPES.map((shape) => (
                          <SelectItem key={shape} value={shape}>
                            {dict.shapes[shape]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium">{dict.logoLabel}</span>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleLogoFile(file);
                    e.target.value = "";
                  }}
                />
                <div className="flex items-center gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => logoInputRef.current?.click()}>
                    <ImagePlus className="size-4" />
                    {dict.logoChoose}
                  </Button>
                  {logo && (
                    <>
                      <span className="min-w-0 truncate text-sm text-muted-foreground">{logo.name}</span>
                      <Button type="button" variant="ghost" size="sm" onClick={() => setLogo(null)} aria-label={dict.logoRemove}>
                        <X className="size-4" />
                      </Button>
                    </>
                  )}
                </div>
                {logo && (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">{dict.logoSizeLabel}</span>
                      <span className="text-sm text-muted-foreground tabular-nums">{Math.round(logoScale * 100)}%</span>
                    </div>
                    <Slider
                      value={[logoScale]}
                      onValueChange={([value]) => setLogoScale(value)}
                      min={0.1}
                      max={0.3}
                      step={0.01}
                      aria-label={dict.logoSizeLabel}
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm">{dict.logoFrameLabel}</span>
                      <Select value={logoFrame} onValueChange={(value) => setLogoFrame(value as QrShape | "none")}>
                        <SelectTrigger className="w-32" aria-label={dict.logoFrameLabel}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {(["none", ...SHAPES] as const).map((item) => (
                            <SelectItem key={item} value={item}>
                              {item === "none" ? dict.frameNone : dict.shapes[item]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <p className="text-xs text-muted-foreground">{dict.logoHint}</p>
                  </>
                )}
                {logoError && <p className="text-sm text-destructive">{logoError}</p>}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center gap-3 rounded-lg border p-4">
            <div className="flex aspect-square w-full max-w-80 items-center justify-center rounded-md bg-[repeating-conic-gradient(#0000000d_0%_25%,transparent_0%_50%)] bg-[length:16px_16px]">
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- 生成したQRコードのdata URLを表示するため
                <img src={previewUrl} alt={dict.previewAlt} className="max-h-full max-w-full [image-rendering:pixelated]" />
              ) : (
                <span className="p-6 text-center text-sm text-muted-foreground">{dict.emptyPreview}</span>
              )}
            </div>
            {matrix && (
              <span className="text-xs text-muted-foreground">
                {formatTemplate(dict.versionInfo, { version: matrix.version, modules: matrix.size })}
              </span>
            )}
            {matrix && scannable !== null && (
              <p
                className={cn(
                  "flex items-start gap-1.5 text-xs",
                  scannable ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"
                )}
              >
                {scannable ? (
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                )}
                {scannable ? dict.scanOk : dict.scanNg}
              </p>
            )}
            <div className="flex flex-wrap justify-center gap-2">
              <Button type="button" onClick={handleDownloadPng} disabled={!matrix}>
                <Download className="size-4" />
                {dict.downloadPng}
              </Button>
              <Button type="button" variant="outline" onClick={handleDownloadSvg} disabled={!matrix}>
                <Download className="size-4" />
                {dict.downloadSvg}
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleReadFile(file);
              e.target.value = "";
            }}
          />
          {readState.status === "idle" ? (
            <div
              role="button"
              tabIndex={0}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragActive(true);
              }}
              onDragLeave={() => setIsDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragActive(false);
                const file = e.dataTransfer.files?.[0];
                if (file) void handleReadFile(file);
              }}
              className={cn(
                "flex min-h-56 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 text-center transition-colors",
                isDragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-accent/30"
              )}
            >
              <ImageUp className="size-10 text-muted-foreground" aria-hidden="true" />
              <div className="flex flex-col gap-1">
                <p className="font-medium">{dict.readDropLabel}</p>
                <p className="text-sm text-muted-foreground">{dict.readDropHint}</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium">{readState.name}</span>
                  <Button type="button" variant="outline" size="sm" onClick={handleResetRead}>
                    <RefreshCw className="size-4" />
                    {dict.readAnother}
                  </Button>
                </div>
                <div className="flex h-72 items-center justify-center overflow-hidden rounded-md border bg-muted/30">
                  {/* eslint-disable-next-line @next/next/no-img-element -- ローカルのobject URLをそのまま表示するため */}
                  <img src={readState.objectUrl} alt={readState.name} className="max-h-full max-w-full object-contain" />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium">{dict.readResultLabel}</span>
                {readState.status === "reading" ? (
                  <p className="flex items-center gap-2 rounded-md border p-4 text-sm text-muted-foreground">
                    <Loader2 className="size-4 animate-spin" />
                    {dict.reading}
                  </p>
                ) : decodedText === null ? (
                  <p className="rounded-md border border-destructive/40 p-4 text-sm text-destructive">{dict.notFound}</p>
                ) : (
                  <>
                    <Textarea value={decodedText} readOnly className="min-h-40 font-mono text-sm" aria-label={dict.readResultLabel} />
                    {isUrl && <p className="text-xs text-muted-foreground">{dict.urlNote}</p>}
                    <ToolActions getCopyText={() => decodedText} />
                  </>
                )}
              </div>
            </div>
          )}
          {readError && <p className="text-sm text-destructive">{readError}</p>}
        </div>
      )}
    </div>
  );
}
