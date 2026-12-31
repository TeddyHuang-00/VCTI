import { type AssessmentResult, dimensions } from "@vcti/shared/domain/vcti";
import { DIMENSION_COLORS } from "@vcti/shared/lib/colors";

const W = 375;
const H = 600;

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function fillRR(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string
) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

type CanvasImageWithLifecycle = {
  onload: (() => void) | null;
  onerror: ((error?: unknown) => void) | null;
  src: string;
};

export interface CanvasLike {
  width: number;
  height: number;
  getContext: (contextId: "2d") => CanvasRenderingContext2D | null;
}

interface WeappCanvasLike extends CanvasLike {
  createImage?: () => CanvasImageWithLifecycle;
}

function getRenderingContext(canvas: CanvasLike) {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context not available");
  }
  return ctx;
}

function loadCanvasImage(canvas: CanvasLike, src: string): Promise<CanvasImageSource> {
  // WeChat Canvas 2D API (weapp)
  const weappCanvas = canvas as WeappCanvasLike;
  if (typeof weappCanvas.createImage === "function") {
    const img = weappCanvas.createImage();
    if (!img) {
      return Promise.reject(new Error("Canvas image factory not available"));
    }
    return new Promise((resolve, reject) => {
      img.onload = () => resolve(img as unknown as CanvasImageSource);
      img.onerror = reject;
      img.src = src;
    });
  }
  // Standard browser API (h5)
  const img = new Image();
  img.crossOrigin = "anonymous";
  return new Promise((resolve, reject) => {
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export interface RenderOptions {
  result: AssessmentResult;
  archetypePath: string;
  miniappCodePath?: string;
}

export async function renderShareCard(
  canvas: CanvasLike,
  dpr: number,
  options: RenderOptions
): Promise<void> {
  const { result, archetypePath, miniappCodePath } = options;

  canvas.width = W * dpr;
  canvas.height = H * dpr;

  const ctx = getRenderingContext(canvas);
  ctx.scale(dpr, dpr);
  ctx.textBaseline = "top";

  const [character, code] = await Promise.all([
    loadCanvasImage(canvas, archetypePath),
    miniappCodePath ? loadCanvasImage(canvas, miniappCodePath) : null,
  ]);
  const { profile, dimensionScores } = result;
  const mid = W / 2;
  const ink = "#152f32";
  const accent = "#11766b";
  const muted = "#40565a";

  ctx.fillStyle = "#f9faf6";
  ctx.fillRect(0, 0, W, H);
  fillRR(ctx, 16, 16, W - 32, 472, 18, "#ffffff");
  ctx.drawImage(character, mid - 64, 32, 128, 128);

  ctx.textAlign = "center";
  ctx.fillStyle = accent;
  ctx.font = "bold 21px sans-serif";
  ctx.fillText(profile.code, mid, 170);
  ctx.fillStyle = ink;
  ctx.font = "bold 26px sans-serif";
  ctx.fillText(profile.chineseName, mid, 200);
  const quote = `“${profile.quote}”`;
  ctx.fillStyle = "#075b55";
  ctx.font = "15px sans-serif";
  if (ctx.measureText(quote).width > W - 64) ctx.font = "13px sans-serif";
  ctx.fillText(quote, mid, 243);

  const inset = 36;
  const half = mid - inset;
  dimensions.forEach((dim, index) => {
    const score = dimensionScores[dim.id];
    const y = 287 + index * 48;
    const width = half * score.purity;
    const value = Math.round(100 * score.purity);
    ctx.font = "13px sans-serif";
    ctx.fillStyle = muted;
    ctx.textAlign = "left";
    ctx.fillText(`${dim.leftLetter} · ${dim.leftLabel}`, inset, y);
    ctx.textAlign = "right";
    ctx.fillText(`${dim.rightLabel} · ${dim.rightLetter}`, W - inset, y);
    ctx.textAlign = "center";
    ctx.fillStyle = ink;
    ctx.fillText(value === 0 ? "持平" : `${score.letter}  ${value}%`, mid, y);
    fillRR(ctx, inset, y + 22, 2 * half, 7, 3.5, "#edf1ee");
    if (width > 0) {
      fillRR(
        ctx,
        score.leaning === "left" ? mid - width : mid,
        y + 22,
        width,
        7,
        Math.min(width / 2, 3.5),
        DIMENSION_COLORS[dim.id][score.leaning]
      );
    }
    ctx.fillStyle = ink;
    ctx.fillRect(mid - 0.75, y + 20, 1.5, 11);
  });

  ctx.textAlign = "left";
  ctx.fillStyle = accent;
  ctx.font = "bold 18px sans-serif";
  ctx.fillText("VCTI · 编程人格测试", 30, 520);
  ctx.fillStyle = muted;
  ctx.font = "13px sans-serif";
  ctx.fillText("扫码看看你是哪种编程人格", 30, 550);
  if (code) ctx.drawImage(code, W - 105, 504, 78, 78);
}
