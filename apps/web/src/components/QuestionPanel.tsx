import {
  getCurrentQuestion,
  type QuestionnaireAction,
  type QuestionnaireState,
} from "@vcti/shared/app/questionnaire/session";
import { likertLabels } from "@vcti/shared/domain/vcti";
import { type Dispatch, useEffect, useRef } from "react";

interface Props {
  state: QuestionnaireState;
  dispatch: Dispatch<QuestionnaireAction>;
  reset: () => void;
  finish: () => void;
}

export default function QuestionPanel({ state, dispatch, reset, finish }: Props) {
  const { currentIndex, questionOrder, answers } = state;
  const current = getCurrentQuestion(state);
  const value = answers[current.id];
  const isChoice = current.input === "choice";
  const options = isChoice ? current.choices : likertLabels;
  const last = currentIndex === questionOrder.length - 1;
  const heading = useRef<HTMLHeadingElement>(null);
  const lastTap = useRef(0);

  function answer(next: number) {
    const now = Date.now();
    if (now - lastTap.current < 210) return;
    lastTap.current = now;
    dispatch({ type: "answer", questionId: current.id, value: next });
  }

  useEffect(() => {
    if (heading.current?.id === current.id) heading.current.focus({ preventScroll: true });
  }, [current.id]);

  useEffect(() => {
    function key(event: KeyboardEvent) {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.repeat ||
        document.querySelector("dialog[open]")
      )
        return;
      const item = options[Number(event.key) - 1];
      if (item) answer(item.value);
      if (event.key === "ArrowLeft") dispatch({ type: "prev" });
      if (event.key === "ArrowRight") dispatch({ type: "next" });
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  return (
    <section className="quiz">
      <div className="quiz-meta">
        <span>
          <strong>{String(currentIndex + 1).padStart(2, "0")}</strong> / {questionOrder.length}
        </span>
        <span>{isChoice ? "场景选择" : "行为倾向"}</span>
      </div>
      <progress
        value={currentIndex + Number(value !== undefined)}
        max={questionOrder.length}
        aria-label="当前答题进度"
      />
      <div className="question" key={current.id}>
        <p>{isChoice ? "选择最接近你做法的一项" : "这符合你平时的习惯吗？"}</p>
        <h1 ref={heading} tabIndex={-1} id={current.id}>
          <span className="sr-only">第 {currentIndex + 1} 题，</span>
          {current.prompt}
        </h1>
        <div className={isChoice ? "options" : "scale"}>
          {options.map((option, index) => (
            <button
              type="button"
              key={option.value}
              aria-pressed={value === option.value}
              aria-label={option.label}
              onClick={() => answer(option.value)}
            >
              {isChoice ? (
                <b aria-hidden="true">{"ABCD"[index]}</b>
              ) : (
                <i
                  aria-hidden="true"
                  style={
                    { "--size": `${18 + Math.abs(option.value) * 7}px` } as React.CSSProperties
                  }
                />
              )}
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="quiz-nav">
        <button
          className="secondary"
          type="button"
          disabled={currentIndex === 0}
          onClick={() => dispatch({ type: "prev" })}
        >
          ← 上一题
        </button>
        <button className="reset" type="button" onClick={reset}>
          重新开始
        </button>
        {last ? (
          <button className="primary" type="button" disabled={value === undefined} onClick={finish}>
            查看结果 →
          </button>
        ) : (
          <button
            className="secondary"
            type="button"
            disabled={value === undefined}
            onClick={() => dispatch({ type: "next" })}
          >
            下一题 →
          </button>
        )}
      </div>
      <p className="keyboard">按 1 – {options.length} 选择答案，使用 ← → 回看已答题目</p>
    </section>
  );
}
