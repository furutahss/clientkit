import { describe, expect, it } from "vitest";

import { buildQrPaths, generateQrMatrix, renderQrToSvg, type QrMatrix } from "./qr-code";

const subpaths = (d: string) => (d.match(/M/g) ?? []).length;

async function matrixFor(text: string): Promise<QrMatrix> {
  const result = await generateQrMatrix(text, "H");
  if (!result.ok) throw new Error("generate failed");
  return result.matrix;
}

const base = { margin: 4, moduleShape: "square", eyeShape: "square", logo: null } as const;
const colors = { foreground: "#000", background: "#fff", eyeColor: "#f00", gradient: null };
const testLogo = (frame: "none" | "square" | "rounded" | "circle" = "none") => ({
  image: null as unknown as HTMLImageElement,
  dataUrl: "data:image/png;base64,AA==",
  scale: 0.3,
  frame,
});

describe("buildQrPaths", () => {
  it("目以外の暗いモジュールを1つずつ描き、目は3つ×3パスで描く", async () => {
    const matrix = await matrixFor("https://clientkit.dev");
    const dark = matrix.modules.flat().filter(Boolean).length;
    const paths = buildQrPaths(matrix, base, (n) => n);
    // 位置検出パターン1つあたりの暗いモジュールは 外枠24 + 中心9 = 33
    expect(subpaths(paths.modules)).toBe(dark - 33 * 3);
    expect(subpaths(paths.eyes)).toBe(9);
    expect(paths.logo).toBeNull();
  });

  it("ロゴの下のモジュールを描かない", async () => {
    const matrix = await matrixFor("https://clientkit.dev");
    const logo = testLogo();
    const plain = buildQrPaths(matrix, base, (n) => n);
    const withLogo = buildQrPaths(matrix, { ...base, logo }, (n) => n);
    expect(subpaths(withLogo.modules)).toBeLessThan(subpaths(plain.modules));
    expect(withLogo.logo?.size).toBeCloseTo(matrix.size * 0.3);
    // ロゴは余白を含めた中央に置かれる
    expect(withLogo.logo!.x * 2 + withLogo.logo!.size).toBeCloseTo(matrix.size + 8);
    expect(renderQrToSvg(matrix, { ...base, ...colors, logo })).toContain("<image href=");
  });

  it("ロゴの枠は輪（2パス）として描き、ロゴは枠の内側に縮める", async () => {
    const matrix = await matrixFor("https://clientkit.dev");
    const plain = buildQrPaths(matrix, { ...base, logo: testLogo() }, (n) => n);
    const framed = buildQrPaths(matrix, { ...base, logo: testLogo("circle") }, (n) => n);
    expect(subpaths(framed.modules)).toBe(subpaths(plain.modules) + 2);
    expect(framed.logo!.size).toBeLessThan(plain.logo!.size);
    expect(framed.logo!.x * 2 + framed.logo!.size).toBeCloseTo(matrix.size + 8);
  });

  it("丸・角丸では円弧を使い、四角では使わない", async () => {
    const matrix = await matrixFor("a");
    expect(buildQrPaths(matrix, base, (n) => n).modules).not.toContain("A");
    expect(buildQrPaths(matrix, { ...base, moduleShape: "circle" }, (n) => n).modules).toContain("A");
    expect(buildQrPaths(matrix, { ...base, eyeShape: "rounded" }, (n) => n).eyes).toContain("A");
  });
});

describe("renderQrToSvg", () => {
  it("グラデーションを前景色から指定色へかける", async () => {
    const matrix = await matrixFor("a");
    const linear = renderQrToSvg(matrix, { ...base, ...colors, gradient: { type: "linear", color: "#00f" } });
    expect(linear).toContain('<linearGradient id="qr-fill"');
    expect(linear).toContain('stop-color="#000"/><stop offset="1" stop-color="#00f"');
    expect(linear).toContain('fill="url(#qr-fill)"');
    expect(renderQrToSvg(matrix, { ...base, ...colors, gradient: { type: "radial", color: "#00f" } })).toContain("<radialGradient");
    expect(renderQrToSvg(matrix, { ...base, ...colors })).not.toContain("Gradient");
  });
});
