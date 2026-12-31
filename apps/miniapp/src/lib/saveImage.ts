import Taro from "@tarojs/taro";
import type { AssessmentResult } from "@vcti/shared/domain/vcti";
import { portraitPath } from "./portraits";
import { type CanvasLike, renderShareCard } from "./renderShareCard";

const miniappCodePath = "/assets/miniapp-qrcode.jpeg";
export const weapp = Taro.getEnv() === Taro.ENV_TYPE.WEAPP;

async function getCanvasNode() {
  const nodes = await new Promise<Array<{ node?: Taro.Canvas & CanvasLike }>>((resolve) => {
    Taro.createSelectorQuery()
      .select("#shareCanvas")
      .fields({ node: true, size: true })
      .exec(resolve);
  });
  const canvas = nodes[0]?.node;
  if (!canvas) throw new Error("Canvas not available");
  return canvas;
}

async function saveToAlbum(filePath: string) {
  const scope = "scope.writePhotosAlbum";
  const { authSetting } = await Taro.getSetting();
  if (!authSetting[scope]) {
    try {
      await Taro.authorize({ scope });
    } catch {
      const { confirm } = await Taro.showModal({
        title: "需要相册权限",
        content: "允许保存图片到相册后即可继续。",
        confirmText: "去设置",
        confirmColor: "#11766b",
      });
      if (!confirm || !(await Taro.openSetting()).authSetting[scope]) return;
    }
  }
  await Taro.saveImageToPhotosAlbum({ filePath });
  await Taro.showToast({ title: "已保存到相册", icon: "success" });
}

export async function saveMiniappCode() {
  // The album API expects a writable file path, not a bundled resource.
  const fs = Taro.getFileSystemManager();
  const tempPath = `${Taro.env.USER_DATA_PATH}/miniapp-qrcode.jpeg`;
  await new Promise<void>((resolve, reject) => {
    fs.readFile({
      filePath: miniappCodePath,
      success: (res) =>
        fs.writeFile({
          filePath: tempPath,
          data: res.data,
          success: () => resolve(),
          fail: reject,
        }),
      fail: reject,
    });
  });
  await saveToAlbum(tempPath);
}

export async function saveReport(result: AssessmentResult) {
  const options = { result, archetypePath: portraitPath(result.profile), miniappCodePath };
  if (!weapp) {
    const canvas = document.createElement("canvas");
    await renderShareCard(canvas, 3, options);
    const anchor = document.createElement("a");
    anchor.download = `vcti-${result.code}.png`;
    anchor.href = canvas.toDataURL("image/png");
    anchor.click();
    return;
  }
  const canvas = await getCanvasNode();
  await renderShareCard(canvas, 3, options);
  const { tempFilePath } = await Taro.canvasToTempFilePath({
    canvas,
    fileType: "png",
  });
  await saveToAlbum(tempFilePath);
}
