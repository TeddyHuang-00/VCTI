import {
  createInitialQuestionnaireState,
  getAssessmentFromState,
  getQuestionnaireProgress,
  questionnaireReducer,
} from "@vcti/shared/app/questionnaire/session";
import { PERSONALITY_CODES, serializeDimensionScores } from "@vcti/shared/domain/vcti";
import { useEffect, useReducer, useRef } from "react";
import QuestionPanel from "./QuestionPanel";

const progressKey = "vcti:progress:2";

function storeProgress(value?: string) {
  try {
    if (value) sessionStorage.setItem(progressKey, value);
    else sessionStorage.removeItem(progressKey);
  } catch {
    // The session still works when the browser blocks storage.
  }
}

export default function VctiApp({ basePath }: { basePath: string }) {
  const [state, dispatch] = useReducer(questionnaireReducer, undefined, () =>
    createInitialQuestionnaireState()
  );
  const reset = useRef<HTMLDialogElement>(null);
  const { answered, total } = getQuestionnaireProgress(state);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(progressKey);
      if (saved) dispatch({ type: "restore", saved: JSON.parse(saved) });
    } catch {
      storeProgress();
    }
  }, []);
  useEffect(() => {
    if (state.started && answered) storeProgress(JSON.stringify(state));
  }, [state, answered]);

  function finish() {
    const result = getAssessmentFromState(state);
    if (result.completionRatio < 1) return;
    storeProgress();
    window.location.assign(
      `${basePath}result/${result.code.toLowerCase()}/?${serializeDimensionScores(result)}`
    );
  }

  return (
    <>
      {state.started ? (
        <QuestionPanel
          state={state}
          dispatch={dispatch}
          reset={() => reset.current?.showModal()}
          finish={finish}
        />
      ) : (
        <section className="intro">
          <div className="eyebrow" lang="en">
            Vibe-Coder Type Indicator
          </div>
          <h1>
            你是哪种<span>编程人格</span>？
          </h1>
          <p>
            从写下第一行代码到发布上线，<span>发现你的开发风格。</span>
          </p>
          <img
            className="scene"
            src={`${basePath}archetypes/scene.svg`}
            alt="快跑者、数字考古学家、提示词专家、AI 架构师和代码诗人"
            width="1040"
            height="320"
            fetchPriority="high"
          />
          <button className="primary" type="button" onClick={() => dispatch({ type: "start" })}>
            {answered ? "继续测试" : "开始测试"}
            <span aria-hidden="true">→</span>
          </button>
          {answered ? (
            <div className="resume">
              已答 {answered} / {total} 题{" "}
              <button className="link" type="button" onClick={() => reset.current?.showModal()}>
                重新开始
              </button>
            </div>
          ) : (
            <ul className="facts">
              <li>
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <rect x="5" y="4" width="14" height="17" rx="2" />
                  <path d="M9 3h6v3H9zM9 11h6m-6 5h4" />
                </svg>
                {`${total} 道题`}
              </li>
              <li>
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 6v6l4 2" />
                </svg>
                约 3 分钟
              </li>
              <li>
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M3 8l9-5 9 5-9 5-9-5zm0 4 9 5 9-5M3 16l9 5 9-5" />
                </svg>
                {`${PERSONALITY_CODES.length} 种人格`}
              </li>
            </ul>
          )}
        </section>
      )}
      <dialog ref={reset} aria-labelledby="restart-title">
        <h2 id="restart-title">重新开始测试？</h2>
        <p>这会清除本次作答记录，并重新排列题目。</p>
        <form method="dialog" className="actions">
          <button className="secondary" type="submit">
            取消
          </button>
          <button
            className="primary"
            type="submit"
            onClick={() => {
              storeProgress();
              dispatch({ type: "restart" });
              dispatch({ type: "start" });
            }}
          >
            重新开始
          </button>
        </form>
      </dialog>
    </>
  );
}
