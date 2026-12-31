import { Button, Canvas, Image, Text, View } from "@tarojs/components";
import Taro, { useShareAppMessage } from "@tarojs/taro";
import { dimensions, readAssessment, serializeDimensionScores } from "@vcti/shared/domain/vcti";
import { DIMENSION_COLORS } from "@vcti/shared/lib/colors";
import { useMemo, useState } from "react";
import { portraitPath, showProfile } from "../../lib/portraits";
import { saveMiniappCode, saveReport, weapp } from "../../lib/saveImage";
import "./index.scss";

function goHome() {
  Taro.redirectTo({ url: "/pages/index/index" });
}

export default function ResultPage() {
  const [saving, setSaving] = useState<"report" | "code" | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const result = useMemo(() => {
    const params = Taro.getCurrentInstance().router?.params ?? {};
    return readAssessment({ get: (key) => params[key] ?? null });
  }, []);

  useShareAppMessage(() =>
    result
      ? {
          title: `我的编程人格是 ${result.code} · ${result.profile.chineseName}`,
          path: `/pages/result/index?${serializeDimensionScores(result)}`,
        }
      : { title: "VCTI · 编程人格测试", path: "/pages/index/index" }
  );

  async function save(kind: "report" | "code") {
    if (saving || !result) return;
    setSaving(kind);
    try {
      if (kind === "report") await saveReport(result);
      else await saveMiniappCode();
    } catch {
      Taro.showToast({ title: "保存失败，请重试", icon: "none" });
    } finally {
      setSaving(null);
    }
  }

  if (!result) {
    return (
      <View className="vcti report">
        <View className="name">结果链接不完整</View>
        <View className="note">请检查分享链接，或重新完成测试。</View>
        <Button className="btn primary" onClick={goHome}>
          返回测试
        </Button>
      </View>
    );
  }

  const { profile, primaryProfile } = result;
  return (
    <View className="vcti report">
      <View className="eyebrow">{profile.isEasterEgg ? "隐藏人格" : "你的编程人格"}</View>
      <View className="paper">
        <Image className="portrait" mode="aspectFit" src={portraitPath(profile)} />
        <View className="code">{profile.code}</View>
        <View className="name">{profile.chineseName}</View>
        <View className="summary">{profile.summary}</View>
        <View className="quote">“{profile.quote}”</View>
        <View className="breakdown">
          <View className="heading">四维倾向</View>
          <View className="note">离中线越远，偏向越明显。点按查看详情。</View>
          {dimensions.map((dim) => {
            const score = result.dimensionScores[dim.id];
            const left = score.leaning === "left";
            const value = Math.round(100 * score.purity);
            const open = expanded === dim.id;
            return (
              <View
                className="metric"
                key={dim.id}
                onClick={() => setExpanded(open ? null : dim.id)}
              >
                <View className="row">
                  <Text className="label">{dim.name}</Text>
                  <Text className="side">
                    {value === 0
                      ? "两侧持平"
                      : `${left ? dim.leftLabel : dim.rightLabel} · ${value}%`}{" "}
                    {open ? "−" : "＋"}
                  </Text>
                </View>
                <View className="rail">
                  <View
                    className="bar"
                    style={{
                      backgroundColor: DIMENSION_COLORS[dim.id][score.leaning],
                      width: `${score.purity * 50}%`,
                      left: `${left ? 50 - score.purity * 50 : 50}%`,
                    }}
                  />
                  <View className="midline" />
                </View>
                <View className="row note">
                  <Text>
                    {dim.leftLetter} · {dim.leftLabel}
                  </Text>
                  <Text>
                    {dim.rightLabel} · {dim.rightLetter}
                  </Text>
                </View>
                {open && (
                  <View className="explanation">
                    {dim.detailBody}
                    {value === 0 && ` 本项由场景题决定字母 ${score.letter}。`}
                  </View>
                )}
              </View>
            );
          })}
          {profile.isEasterEgg && (
            <Button className="btn quiet base" onClick={() => showProfile(primaryProfile)}>
              常规人格 · {primaryProfile.code} {primaryProfile.chineseName} ↗
            </Button>
          )}
        </View>
      </View>
      <View className="row actions">
        <Button
          className="btn primary"
          onClick={() => save("report")}
          disabled={!!saving}
          loading={saving === "report"}
        >
          保存结果图
        </Button>
        {weapp && (
          <Button className="btn" openType="share">
            分享给朋友
          </Button>
        )}
        <Button className="btn quiet" onClick={goHome}>
          再测一次
        </Button>
      </View>
      {weapp && (
        <>
          <Button
            className="btn quiet invite"
            onClick={() => save("code")}
            disabled={!!saving}
            loading={saving === "code"}
          >
            保存小程序码
          </Button>
          <Canvas id="shareCanvas" type="2d" className="export-canvas" />
        </>
      )}
    </View>
  );
}
