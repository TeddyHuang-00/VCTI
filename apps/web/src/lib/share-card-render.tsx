/** @jsxImportSource react */
import resvgWasmUrl from "@resvg/resvg-wasm/index_bg.wasm?url";
import type { AssessmentResult } from "@vcti/shared/domain/vcti/types";
import layoutWasmUrl from "satori/layout.wasm?url";
import ShareCardTemplate from "@/lib/ShareCardTemplate";
import { initSatoriEngine, renderSatoriToPng } from "@/lib/satori-core";

const SHARE_CARD_WIDTH = 720;
const SHARE_CARD_HEIGHT = 1000;
const SHARE_EXPORT_SCALE = 1.5;

let engine: Promise<void> | undefined;
let font: Promise<ArrayBuffer> | undefined;

async function fetchBuffer(path: string) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Failed to load ${path}`);
  return response.arrayBuffer();
}

function loadAssets(basePath: string) {
  engine ??= Promise.all([fetchBuffer(layoutWasmUrl), fetchBuffer(resvgWasmUrl)])
    .then(([layout, resvg]) => initSatoriEngine(new Uint8Array(layout), new Uint8Array(resvg)))
    .catch((error) => {
      engine = undefined;
      throw error;
    });
  font ??= fetchBuffer(`${basePath}fonts/LXGWNeoXiHei-Regular.ttf`).catch((error) => {
    font = undefined;
    throw error;
  });
  return Promise.all([font, engine]);
}

export async function renderShareCardToPng({
  result,
  basePath,
  archetypeDataUrl,
  questionnaireQrDataUrl,
}: {
  result: AssessmentResult;
  basePath: string;
  archetypeDataUrl: string;
  questionnaireQrDataUrl: string;
}) {
  const [data] = await loadAssets(basePath);

  return renderSatoriToPng(
    <ShareCardTemplate
      result={result}
      archetypeDataUrl={archetypeDataUrl}
      questionnaireQrDataUrl={questionnaireQrDataUrl}
    />,
    {
      width: SHARE_CARD_WIDTH,
      height: SHARE_CARD_HEIGHT,
      fonts: [{ name: "LXGW Neo XiHei", data, weight: 400, style: "normal" as const }],
    },
    { fitTo: { mode: "zoom", value: SHARE_EXPORT_SCALE } }
  );
}
