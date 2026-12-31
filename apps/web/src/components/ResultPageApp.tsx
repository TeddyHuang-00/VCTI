import {
  personalityProfiles,
  type ResultCode,
  readAssessment,
  serializeDimensionScores,
} from "@vcti/shared/domain/vcti";
import { useState } from "react";
import ResultSummary, { Portrait } from "@/components/ResultSummary";

async function loadImageAsDataUrl(src: string) {
  const response = await fetch(src);
  if (!response.ok) throw new Error(`Failed to load image: ${src}`);
  const blob = await response.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = filename;
  link.href = url;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ResultPageApp({
  basePath,
  initialCode,
  questionnaireQrDataUrl,
}: {
  basePath: string;
  initialCode: ResultCode;
  questionnaireQrDataUrl: string;
}) {
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [manualLink, setManualLink] = useState("");
  const params = new URLSearchParams(window.location.search);
  const result = readAssessment(params, initialCode);
  const profile = personalityProfiles[initialCode];

  if (!result) {
    const incomplete = ["ma", "dv", "rj", "cp", "code", "base"].some((key) => params.has(key));
    return (
      <div className="report">
        {incomplete ? (
          <section className="empty">
            <h1>结果链接不完整</h1>
            <p>请检查是否复制了完整的分享链接，或重新作答。</p>
            <a href={basePath} className="primary">
              返回测试
            </a>
          </section>
        ) : (
          <div className="profile-page">
            <Portrait profile={profile} basePath={basePath} />
            <div className="actions">
              <a className="secondary" href={`${basePath}types/`}>
                浏览图鉴
              </a>
              <a className="primary" href={basePath}>
                我也测一测
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  async function handleSaveImage() {
    if (!result || saving) return;
    setSaving(true);
    setMessage("");
    setManualLink("");
    try {
      const [{ renderShareCardToPng }, archetypeDataUrl] = await Promise.all([
        import("@/lib/share-card-render"),
        loadImageAsDataUrl(`${basePath}archetypes/${profile.imageName}`),
      ]);
      const png = await renderShareCardToPng({
        result,
        basePath,
        archetypeDataUrl,
        questionnaireQrDataUrl,
      });
      downloadBlob(
        new Blob([new Uint8Array(png).buffer], { type: "image/png" }),
        `${profile.code.toLowerCase()}-vcti-share-card.png`
      );
      setMessage("结果图已生成，请查看浏览器下载记录。");
    } catch {
      setMessage("图片生成失败，请重试或复制分享链接。");
    } finally {
      setSaving(false);
    }
  }

  async function handleCopyLink() {
    if (!result) return;
    const url = new URL(window.location.pathname, window.location.origin);
    url.search = serializeDimensionScores(result);
    try {
      await navigator.clipboard.writeText(url.href);
      setManualLink("");
      setMessage("分享链接已复制。");
    } catch {
      setMessage("浏览器无法自动复制，请选中下方链接手动复制。");
      setManualLink(url.href);
    }
  }

  return (
    <section className="report">
      <div className="eyebrow">{profile.isEasterEgg ? "隐藏人格" : "你的编程人格"}</div>
      <ResultSummary result={result} basePath={basePath} />
      <div className="actions">
        <button className="primary" type="button" disabled={saving} onClick={handleSaveImage}>
          {saving ? "生成中…" : "保存结果图"}
        </button>
        <button className="secondary" type="button" onClick={handleCopyLink}>
          复制分享链接
        </button>
        <a className="link" href={basePath}>
          再测一次
        </a>
      </div>
      <p role="status">{message}</p>
      {manualLink && (
        <input
          readOnly
          aria-label="分享链接"
          value={manualLink}
          onFocus={(e) => e.currentTarget.select()}
        />
      )}
      <div className="invite">
        <img width="84" height="84" src={questionnaireQrDataUrl} alt="测试首页二维码" />
        扫码邀请朋友参与测试
      </div>
    </section>
  );
}
