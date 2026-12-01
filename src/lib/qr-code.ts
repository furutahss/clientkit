/**
 * QRコードの生成と読み取り。
 * @zxing/library はサイズが大きいため、利用するときに動的に読み込む。
 */

export type ErrorCorrectionLevel = "L" | "M" | "Q" | "H";

export type QrMatrix = {
  /** 1辺のモジュール数（余白を含まない） */
  size: number;
  version: number;
  /** modules[y][x] が true のときに暗いモジュール */
  modules: boolean[][];
};

export type QrGenerateResult = { ok: true; matrix: QrMatrix } | { ok: false; error: "too-long" | "unknown" };

export async function generateQrMatrix(
  text: string,
  level: ErrorCorrectionLevel
): Promise<QrGenerateResult> {
  const zxing = await import("@zxing/library");
  const hints = new Map();
  hints.set(zxing.EncodeHintType.CHARACTER_SET, "UTF-8");
  try {
    const code = zxing.QRCodeEncoder.encode(
      text,
      zxing.QRCodeDecoderErrorCorrectionLevel.fromString(level),
      hints
    );
    const matrix = code.getMatrix();
    const size = matrix.getWidth();
    const modules: boolean[][] = [];
    for (let y = 0; y < size; y += 1) {
      const row: boolean[] = [];
      for (let x = 0; x < size; x += 1) row.push(matrix.get(x, y) === 1);
      modules.push(row);
    }
    return { ok: true, matrix: { size, version: code.getVersion().getVersionNumber(), modules } };
  } catch (error) {
    // 本番ビルドではクラス名が短縮されるため、メッセージでも判定する
    const text = error instanceof Error ? `${error.name} ${error.message}` : String(error);
    return { ok: false, error: /WriterException|too big|data bits/i.test(text) ? "too-long" : "unknown" };
  }
}

export type QrShape = "square" | "rounded" | "circle";

export type QrLogo = {
  /** PNG出力で描画する画像 */
  image: HTMLImageElement;
  /** SVG出力に埋め込むdata URL */
  dataUrl: string;
  /** QRコード（余白を除く）の1辺に対する割合 */
  scale: number;
  /** ロゴを囲む枠の形 */
  frame: QrShape | "none";
};

/** 前景色（開始色）から color へのグラデーション */
export type QrGradient = { type: "linear" | "radial"; color: string };

export type QrRenderOptions = {
  /** 出力画像の1辺のピクセル数（余白を含む） */
  pixelSize: number;
  /** 余白のモジュール数（仕様上の推奨は4） */
  margin: number;
  foreground: string;
  background: string;
  /** 3隅の位置検出パターン（目）の色 */
  eyeColor: string;
  moduleShape: QrShape;
  eyeShape: QrShape;
  logo: QrLogo | null;
  /** ドットに適用するグラデーション（null なら単色） */
  gradient: QrGradient | null;
};

/** 角の丸み（0で四角、1で円） */
const ROUNDNESS: Record<QrShape, number> = { square: 0, rounded: 0.5, circle: 1 };

/** 四隅の半径 [左上, 右上, 右下, 左下] を指定した矩形のパス */
function rectPath(l: number, t: number, r: number, b: number, [tl, tr, br, bl]: number[]): string {
  const arc = (rad: number, x: number, y: number) => (rad ? `A${rad} ${rad} 0 0 1 ${x} ${y}` : "");
  return `M${l + tl} ${t}H${r - tr}${arc(tr, r, t + tr)}V${b - br}${arc(br, r - br, b)}H${l + bl}${arc(bl, l, b - bl)}V${t + tl}${arc(tl, l + tl, t)}Z`;
}

/**
 * QRコードの模様をSVGのパスとして組み立てる。
 * toPx はモジュール単位の座標を出力座標へ変換する（PNGでは整数ピクセルに丸めて隙間を防ぐ）。
 */
export function buildQrPaths(
  matrix: QrMatrix,
  options: Pick<QrRenderOptions, "margin" | "moduleShape" | "eyeShape" | "logo">,
  toPx: (n: number) => number
): { modules: string; eyes: string; logo: { x: number; y: number; size: number } | null } {
  const n = matrix.size;
  const m = options.margin;
  const shape = (x: number, y: number, side: number, radii: number[]) => {
    const l = toPx(x + m);
    const t = toPx(y + m);
    const r = toPx(x + m + side);
    const b = toPx(y + m + side);
    return rectPath(l, t, r, b, radii.map((v) => (v * (r - l)) / side));
  };

  // ロゴの下になるモジュールは描かない（誤り訂正で補う）
  const { logo } = options;
  const logoSide = logo ? n * logo.scale : 0;
  const logoStart = (n - logoSide) / 2;
  const underLogo = (x: number, y: number) =>
    logoSide > 0 && x + 1 > logoStart && x < logoStart + logoSide && y + 1 > logoStart && y < logoStart + logoSide;
  const isEye = (x: number, y: number) => (x < 7 || x >= n - 7) && (y < 7 || y >= n - 7) && !(x >= n - 7 && y >= n - 7);
  const isDrawn = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < n && y < n && matrix.modules[y][x] && !isEye(x, y) && !underLogo(x, y);

  let modules = "";
  for (let y = 0; y < n; y += 1) {
    for (let x = 0; x < n; x += 1) {
      if (!isDrawn(x, y)) continue;
      let radii = [0, 0, 0, 0];
      if (options.moduleShape === "circle") radii = [0.5, 0.5, 0.5, 0.5];
      if (options.moduleShape === "rounded") {
        // 隣り合うモジュールとはつなげ、外側に面した角だけを丸める
        const up = isDrawn(x, y - 1);
        const down = isDrawn(x, y + 1);
        const left = isDrawn(x - 1, y);
        const right = isDrawn(x + 1, y);
        radii = [!up && !left, !up && !right, !down && !right, !down && !left].map((round) => (round ? 0.5 : 0));
      }
      modules += shape(x, y, 1, radii);
    }
  }

  // 目は「外枠 - 穴 + 中心」を evenodd で塗る
  const outer = ROUNDNESS[options.eyeShape] * 3.5;
  const hole = Math.max(0, outer - 1);
  const inner = ROUNDNESS[options.eyeShape] * 1.5;
  let eyes = "";
  for (const [ex, ey] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
    eyes += shape(ex, ey, 7, [outer, outer, outer, outer]);
    eyes += shape(ex + 1, ey + 1, 5, [hole, hole, hole, hole]);
    eyes += shape(ex + 2, ey + 2, 3, [inner, inner, inner, inner]);
  }

  let logoBox = null;
  if (logo) {
    let pad = 0;
    if (logo.frame !== "none") {
      // 枠は太さ0.5モジュールの輪として、ドットと同じ色で塗る
      const outerRadius = (ROUNDNESS[logo.frame] * logoSide) / 2;
      const innerRadius = Math.max(0, outerRadius - 0.5);
      modules += shape(logoStart, logoStart, logoSide, [outerRadius, outerRadius, outerRadius, outerRadius]);
      modules += shape(logoStart + 0.5, logoStart + 0.5, logoSide - 1, [innerRadius, innerRadius, innerRadius, innerRadius]);
      // 丸枠でもロゴの角が枠に重ならないよう、内側に余白をとる
      pad = logoSide * 0.18;
    }
    const start = toPx(logoStart + m + pad);
    logoBox = { x: start, y: start, size: toPx(logoStart + m + logoSide - pad) - start };
  }
  return { modules, eyes, logo: logoBox };
}

export function renderQrToCanvas(matrix: QrMatrix, options: QrRenderOptions): HTMLCanvasElement {
  const total = matrix.size + options.margin * 2;
  const canvas = document.createElement("canvas");
  canvas.width = options.pixelSize;
  canvas.height = options.pixelSize;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.fillStyle = options.background;
  ctx.fillRect(0, 0, options.pixelSize, options.pixelSize);
  const scale = options.pixelSize / total;
  // 隣接するモジュールの間に隙間ができないよう、整数座標に丸めて塗る
  const paths = buildQrPaths(matrix, options, (n) => Math.round(n * scale));
  ctx.fillStyle = options.foreground;
  if (options.gradient) {
    // グラデーションは余白を除いたQRコードの範囲にかける（SVGと同じ配置）
    const a = options.margin * scale;
    const b = (options.margin + matrix.size) * scale;
    const c = (a + b) / 2;
    const gradient =
      options.gradient.type === "linear"
        ? ctx.createLinearGradient(a, a, b, b)
        : ctx.createRadialGradient(c, c, 0, c, c, (b - a) / Math.SQRT2);
    gradient.addColorStop(0, options.foreground);
    gradient.addColorStop(1, options.gradient.color);
    ctx.fillStyle = gradient;
  }
  ctx.fill(new Path2D(paths.modules), "evenodd");
  ctx.fillStyle = options.eyeColor;
  ctx.fill(new Path2D(paths.eyes), "evenodd");
  if (options.logo && paths.logo) {
    // 縦横比を保ったまま枠内に収める（SVGの xMidYMid meet と同じ）
    const { image } = options.logo;
    const w = image.naturalWidth || 1;
    const h = image.naturalHeight || 1;
    const fit = paths.logo.size / Math.max(w, h);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      image,
      paths.logo.x + (paths.logo.size - w * fit) / 2,
      paths.logo.y + (paths.logo.size - h * fit) / 2,
      w * fit,
      h * fit
    );
  }
  return canvas;
}

export function renderQrToSvg(matrix: QrMatrix, options: Omit<QrRenderOptions, "pixelSize">): string {
  const total = matrix.size + options.margin * 2;
  const paths = buildQrPaths(matrix, options, (n) => n);
  const crisp =
    options.moduleShape === "square" && options.eyeShape === "square" && (options.logo?.frame ?? "none") === "none"
      ? ' shape-rendering="crispEdges"'
      : "";
  const a = options.margin;
  const b = options.margin + matrix.size;
  const stops = options.gradient
    ? `<stop offset="0" stop-color="${options.foreground}"/><stop offset="1" stop-color="${options.gradient.color}"/>`
    : "";
  const gradient = !options.gradient
    ? ""
    : options.gradient.type === "linear"
      ? `<defs><linearGradient id="qr-fill" gradientUnits="userSpaceOnUse" x1="${a}" y1="${a}" x2="${b}" y2="${b}">${stops}</linearGradient></defs>`
      : `<defs><radialGradient id="qr-fill" gradientUnits="userSpaceOnUse" cx="${(a + b) / 2}" cy="${(a + b) / 2}" r="${(b - a) / Math.SQRT2}">${stops}</radialGradient></defs>`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" fill-rule="evenodd"${crisp}>`,
    gradient,
    `<rect width="${total}" height="${total}" fill="${options.background}"/>`,
    `<path fill="${options.gradient ? "url(#qr-fill)" : options.foreground}" d="${paths.modules}"/>`,
    `<path fill="${options.eyeColor}" d="${paths.eyes}"/>`,
    options.logo && paths.logo
      ? `<image href="${options.logo.dataUrl.replace(/"/g, "%22")}" x="${paths.logo.x}" y="${paths.logo.y}" width="${paths.logo.size}" height="${paths.logo.size}"/>`
      : "",
    "</svg>",
  ].join("");
}

/** 読み取り時に画像を縮小する最大辺（大きすぎる画像は処理が重くなるため） */
const MAX_DECODE_SIZE = 1600;

function toLuminance(imageData: ImageData): Uint8ClampedArray {
  const { data, width, height } = imageData;
  const luminance = new Uint8ClampedArray(width * height);
  for (let i = 0; i < width * height; i += 1) {
    const alpha = data[i * 4 + 3] / 255;
    // 透過部分は白背景として扱う
    const r = data[i * 4] * alpha + 255 * (1 - alpha);
    const g = data[i * 4 + 1] * alpha + 255 * (1 - alpha);
    const b = data[i * 4 + 2] * alpha + 255 * (1 - alpha);
    luminance[i] = (r * 299 + g * 587 + b * 114) / 1000;
  }
  return luminance;
}

export type QrDecodeResult = { ok: true; text: string } | { ok: false };

/** 画像からQRコードを読み取る */
export async function decodeQrFromImage(image: HTMLImageElement): Promise<QrDecodeResult> {
  const zxing = await import("@zxing/library");
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  if (!width || !height) return { ok: false };

  const hints = new Map();
  hints.set(zxing.DecodeHintType.TRY_HARDER, true);
  hints.set(zxing.DecodeHintType.POSSIBLE_FORMATS, [zxing.BarcodeFormat.QR_CODE]);
  const reader = new zxing.QRCodeReader();

  // 元の大きさで読めない場合に備えて、縮小した画像でも試す
  const baseScale = Math.min(1, MAX_DECODE_SIZE / Math.max(width, height));
  for (const scale of [baseScale, baseScale / 2, baseScale / 4]) {
    const w = Math.max(1, Math.round(width * scale));
    const h = Math.max(1, Math.round(height * scale));
    if (Math.min(w, h) < 21) break;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return { ok: false };
    ctx.drawImage(image, 0, 0, w, h);
    const luminance = toLuminance(ctx.getImageData(0, 0, w, h));
    const source = new zxing.RGBLuminanceSource(luminance, w, h);
    for (const candidate of [source, source.invert()]) {
      try {
        const result = reader.decode(new zxing.BinaryBitmap(new zxing.HybridBinarizer(candidate)), hints);
        return { ok: true, text: result.getText() };
      } catch {
        reader.reset();
      }
    }
  }
  return { ok: false };
}
