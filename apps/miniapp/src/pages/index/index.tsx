import { Button, Image, Text, View } from "@tarojs/components";
import Taro from "@tarojs/taro";
import {
  createInitialQuestionnaireState,
  getAssessmentFromState,
  getCurrentQuestion,
  getQuestionnaireProgress,
  type QuestionnaireState,
  questionnaireReducer,
  restoreSession,
} from "@vcti/shared/app/questionnaire/session";
import {
  likertLabels,
  PERSONALITY_CODES,
  serializeDimensionScores,
} from "@vcti/shared/domain/vcti";
import { useEffect, useReducer, useRef } from "react";
import "./index.scss";

const key = "vcti:progress:2";

function loadProgress() {
  try {
    const saved = restoreSession(Taro.getStorageSync(key));
    if (saved) return saved;
  } catch {
    // Local storage is optional.
  }
  return createInitialQuestionnaireState();
}

function saveProgress(state?: QuestionnaireState) {
  try {
    if (state) Taro.setStorageSync(key, state);
    else Taro.removeStorageSync(key);
  } catch {
    // Keep the test usable with full or disabled storage.
  }
}

function about() {
  Taro.showModal({
    title: "测试说明",
    content:
      "回想最近一次开发经历，按平时的做法作答。每个维度包含四道陈述题和一道场景题，平分时以场景选择决定字母。\n\n进度仅保存在本机，完成或重新开始后清除。分享链接仅包含类型和四维得分。",
    confirmText: "知道了",
    confirmColor: "#11766b",
    showCancel: false,
  });
}

export default function IndexPage() {
  const [state, dispatch] = useReducer(questionnaireReducer, undefined, loadProgress);
  const { answered, total } = getQuestionnaireProgress(state);
  const current = getCurrentQuestion(state);
  const value = state.answers[current.id];
  const last = state.currentIndex === total - 1;
  const lastTap = useRef(0);

  useEffect(() => {
    if (state.started && answered) saveProgress(state);
  }, [state, answered]);

  function choose(next: number) {
    const now = Date.now();
    if (now - lastTap.current < 210) return;
    lastTap.current = now;
    dispatch({ type: "answer", questionId: current.id, value: next });
  }

  async function restart() {
    const { confirm } = await Taro.showModal({
      title: "重新开始测试？",
      content: "这会清除本次作答记录，并重新排列题目。",
      confirmColor: "#11766b",
      confirmText: "重新开始",
    });
    if (confirm) {
      saveProgress();
      dispatch({ type: "restart" });
      dispatch({ type: "start" });
    }
  }

  async function finish() {
    if (answered < total) return;
    const query = serializeDimensionScores(getAssessmentFromState(state));
    try {
      await Taro.redirectTo({ url: `/pages/result/index?${query}` });
      saveProgress();
    } catch {
      Taro.showToast({ title: "无法打开结果，请重试", icon: "none" });
    }
  }

  return (
    <View className="vcti test-page">
      <View className="row mast">
        <View className="wordmark">
          <Image mode="aspectFit" className="mark" src="/assets/archetypes/mark.png" />
          VCTI
        </View>
        <Button
          className="btn quiet"
          onClick={() => Taro.navigateTo({ url: "/pages/types/index" })}
        >
          人格图鉴
        </Button>
        <Button className="btn quiet" onClick={about}>
          测试说明
        </Button>
      </View>
      {!state.started ? (
        <View className="intro">
          <View className="eyebrow">Vibe-Coder Type Indicator</View>
          <View className="headline">
            你是哪种<Text className="accent">编程人格</Text>？
          </View>
          <View className="subtitle">从写下第一行代码到发布上线，{"\n"}发现你的开发风格。</View>
          <Image className="scene" src="/assets/archetypes/scene.png" mode="aspectFit" />
          <Button className="btn primary start" onClick={() => dispatch({ type: "start" })}>
            {answered ? "继续测试" : "开始测试"}　→
          </Button>
          {answered ? (
            <View className="row note resume">
              已答 {answered} / {total} 题
              <Button className="btn quiet" onClick={restart}>
                重新开始
              </Button>
            </View>
          ) : (
            <View className="note facts">
              {total} 道题　·　约 3 分钟　·　{PERSONALITY_CODES.length} 种人格
            </View>
          )}
        </View>
      ) : (
        <View className="quiz">
          <View className="row note">
            <View>
              <Text className="code">{String(state.currentIndex + 1).padStart(2, "0")}</Text> /{" "}
              {total}
            </View>
            <Text>{current.input === "choice" ? "场景选择" : "行为倾向"}</Text>
          </View>
          <View className="track">
            <View
              className="fill"
              style={{
                width: `${((state.currentIndex + Number(value !== undefined)) / total) * 100}%`,
              }}
            />
          </View>
          <View className="question">
            <View className="note">
              {current.input === "choice" ? "选择最接近你做法的一项" : "这符合你平时的习惯吗？"}
            </View>
            <View className="prompt">{current.prompt}</View>
            {current.input === "choice" ? (
              <View className="options">
                {current.choices.map((item, i) => (
                  <Button
                    className={`btn option ${value === item.value ? "selected" : ""}`}
                    key={item.value}
                    onClick={() => choose(item.value)}
                  >
                    <Text className="letter">{"ABCD"[i]}</Text>
                    {item.label}
                  </Button>
                ))}
              </View>
            ) : (
              <View className="scale">
                <View className="row">
                  {likertLabels.map((item) => (
                    <Button
                      aria-label={item.label}
                      className="btn quiet target"
                      key={item.value}
                      onClick={() => choose(item.value)}
                    >
                      <View
                        className={`dot size-${Math.abs(item.value)} ${item.value < 0 ? "left" : item.value > 0 ? "right" : "middle"} ${value === item.value ? "active" : ""}`}
                      />
                    </Button>
                  ))}
                </View>
                <View className="row note">
                  <Text>{likertLabels[0].label}</Text>
                  <Text>{likertLabels[3].label}</Text>
                  <Text>{likertLabels[6].label}</Text>
                </View>
              </View>
            )}
          </View>
          <View className="row controls">
            <Button
              className="btn"
              disabled={!state.currentIndex}
              onClick={() => dispatch({ type: "prev" })}
            >
              ← 上一题
            </Button>
            <Button className="btn quiet" onClick={restart}>
              重新开始
            </Button>
            {last ? (
              <Button className="btn primary" disabled={answered < total} onClick={finish}>
                查看结果 →
              </Button>
            ) : (
              <Button
                className="btn"
                disabled={value === undefined}
                onClick={() => dispatch({ type: "next" })}
              >
                下一题 →
              </Button>
            )}
          </View>
        </View>
      )}
      <View className="note foot">仅供娱乐 · 结果不代表技术水平</View>
    </View>
  );
}
