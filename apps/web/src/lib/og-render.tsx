/** @jsxImportSource react */
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";

import OgImageTemplate from "@/lib/OgImageTemplate";
import { initSatoriEngine, renderSatoriToPng } from "@/lib/satori-core";

const require = createRequire(import.meta.url);
const layoutWasmPath = require.resolve("satori/layout.wasm");
const resvgWasmPath = require.resolve("@resvg/resvg-wasm/index_bg.wasm");
const sansFontPath = join(process.cwd(), "public/fonts/LXGWNeoXiHei-Regular.ttf");
// WenKai is only used at build time. Keep it out of the static site.
const serifFontPath = join(process.cwd(), "../../.cache/fonts/LXGWWenKai-Regular.ttf");

let engineInitPromise: Promise<void> | null = null;
let fontDataPromise: Promise<{ sans: ArrayBuffer; serif: ArrayBuffer }> | null = null;

async function ensureEnginesReady() {
  if (!engineInitPromise) {
    engineInitPromise = (async () => {
      const [layoutWasm, resvgWasm] = await Promise.all([
        readFile(layoutWasmPath),
        readFile(resvgWasmPath),
      ]);
      await initSatoriEngine(layoutWasm, resvgWasm);
    })();
  }
  await engineInitPromise;
}

async function loadFonts() {
  if (!fontDataPromise) {
    fontDataPromise = (async () => {
      const [sans, serif] = await Promise.all([readFile(sansFontPath), readFile(serifFontPath)]);
      return {
        sans: sans.buffer.slice(0) as ArrayBuffer,
        serif: serif.buffer.slice(0) as ArrayBuffer,
      };
    })();
  }
  return fontDataPromise;
}

export async function renderOgPng(code: string, label: string, imageName: string) {
  await ensureEnginesReady();
  const fonts = await loadFonts();
  const svg = await readFile(join(process.cwd(), "public/archetypes", imageName));
  const artwork = `data:image/svg+xml;base64,${svg.toString("base64")}`;

  return renderSatoriToPng(
    <OgImageTemplate artwork={artwork} code={code} label={label} />,
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "LXGW Neo XiHei", data: fonts.sans, weight: 400, style: "normal" as const },
        { name: "LXGW WenKai", data: fonts.serif, weight: 400, style: "normal" as const },
      ],
    },
    { fitTo: { mode: "original" } }
  );
}
