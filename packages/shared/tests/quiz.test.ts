import { describe, expect, test } from "bun:test";
import {
  canCompleteQuestionnaire,
  createInitialQuestionnaireState,
  getCurrentQuestion,
  getQuestionnaireProgress,
  questionnaireReducer,
} from "../src/app/questionnaire/session";
import {
  type AnswerMap,
  calculateAssessment,
  dimensions,
  EASTER_EGG_CODES,
  N_QUESTIONS,
  PERSONALITY_CODES,
  parseDimensionScoresFromQuery,
  parseResultCodeFromQuery,
  personalityProfiles,
  questions,
  readAssessment,
  serializeDimensionScores,
} from "../src/domain/vcti";
import { DIMENSIONS } from "../src/domain/vcti/types";

function responses(...values: number[]) {
  const answers: AnswerMap = {};
  for (const q of questions) {
    const value = values[DIMENSIONS.indexOf(q.dimension)];
    answers[q.id] = q.input === "likert" && q.direction === "left" ? -value : value;
  }
  return answers;
}

function assertReport(answers: AnswerMap, code: string) {
  const report = calculateAssessment(answers);
  expect(report.code).toBe(code);
  expect(report.completionRatio).toBe(1);
  const url = new URLSearchParams(serializeDimensionScores(report));
  for (const restored of [readAssessment(url), readAssessment(url, report.code)]) {
    expect(restored?.code).toBe(code);
    expect(restored?.primaryCode).toBe(report.primaryCode);
    for (const dim of DIMENSIONS) {
      const score = report.dimensionScores[dim];
      expect(restored?.dimensionScores[dim].normalized).toBe(score.normalized);
      expect(restored?.dimensionScores[dim].variance).toBeCloseTo(score.variance, 3);
    }
  }
}

test("one balanced block per dimension, unique ids and illustrations", async () => {
  expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
  for (const dim of dimensions) {
    const items = questions.filter((q) => q.dimension === dim.id);
    expect(items).toHaveLength(N_QUESTIONS);
    for (const direction of ["left", "right"]) {
      expect(items.filter((q) => q.input === "likert" && q.direction === direction)).toHaveLength(
        2
      );
    }
    expect(items.filter((q) => q.input === "choice")).toHaveLength(1);
  }
  const images = Object.values(personalityProfiles).map((p) => p.imageName);
  expect(new Set(images).size).toBe(PERSONALITY_CODES.length + EASTER_EGG_CODES.length);
  for (const name of images) {
    const art = await Bun.file(`${import.meta.dir}/../../../assets/archetypes/${name}`).text();
    expect(art).toContain('viewBox="0 0 256 256"');
    expect(art).not.toMatch(/<image|data:image|<script/);
  }
});

describe("scoring and sharing", () => {
  for (const code of PERSONALITY_CODES) {
    test(code, () =>
      assertReport(
        responses(...dimensions.map((d, i) => (code[i] === d.leftLetter ? -1 : 1))),
        code
      )
    );
  }
  test("all six hidden reports have distinct reachable conditions", () => {
    assertReport(responses(3, 3, 3, 3), "SING");
    assertReport(responses(-3, -3, -3, -3), "LEGEND");
    assertReport(responses(1, 1, 3, 3), "BUG");
    assertReport(responses(3, 3, 1, -1), "HALL");
    assertReport(responses(-1, 3, 3, -1), "SUDO");
    assertReport({ ...responses(0, 0, 0, 0), MA5: 1, DV5: -1, RJ5: 1, CP5: -1 }, "VOID");
  });
  test("the scenario decides exact ties, including on a shared result", () => {
    const tied = { ...responses(1, -1, -1, 1), MA2: -3, MA4: 0 };
    expect(calculateAssessment(tied).dimensionScores.MA.raw).toBe(0);
    assertReport(tied, "ADRP");
  });
  test("single scenario choices, missing answers and invalid inputs cannot force hidden results", () => {
    expect(calculateAssessment({}).profile.isEasterEgg).toBeUndefined();
    assertReport({ ...responses(-1, -1, -1, -1), RJ5: 3 }, "MDRC");
    const invalid = calculateAssessment({
      ...responses(3, 3, 3, 3),
      MA5: 0,
      CP4: NaN,
      RJ3: 4,
      DV2: 0.5,
      fake: 1,
    });
    expect(invalid.answeredCount).toBe(16);
    expect(invalid.code).toBe("AVJP");
  });
  test("accept old numeric and encoded pairs, reject malformed input", () => {
    const query = new URLSearchParams("ma=-1&dv=-1%2C0&rj=-1%252C0&cp=1");
    expect(readAssessment(query)?.code).toBe("MDRP");
    for (const value of ["", "NaN", "1,Infinity", "3.1", "0,11", "1,-3", "1,", "1,,1", "%"]) {
      query.set("ma", value);
      expect(parseDimensionScoresFromQuery(query)).toBeNull();
    }
    query.set("code", "constructor");
    expect(parseResultCodeFromQuery(query)).toBeNull();
  });
});

test("a seeded session rejects stale events and skips, supports edits and a clean restart", () => {
  let state = createInitialQuestionnaireState(0.5);
  expect(state.questionOrder).toEqual(createInitialQuestionnaireState(0.5).questionOrder);
  expect(questionnaireReducer(state, { type: "next" })).toBe(state);
  expect(questionnaireReducer(state, { type: "jump", index: 19 })).toBe(state);
  for (const [index, questionId] of state.questionOrder.entries()) {
    const item = getCurrentQuestion(state);
    expect(item.input).toBe(index % 5 === 4 ? "choice" : "likert");
    expect(questionnaireReducer(state, { type: "answer", questionId, value: 4 })).toBe(state);
    const action = { type: "answer", questionId, value: 1 } as const;
    state = questionnaireReducer(state, action);
    expect(questionnaireReducer(state, action)).toBe(state);
    expect(getQuestionnaireProgress(state).answered).toBe(index + 1);
  }
  expect(state.completed).toBe(true);
  expect(canCompleteQuestionnaire(state)).toBe(true);
  state = questionnaireReducer(state, { type: "prev" });
  expect(state.completed).toBe(false);
  const id = getCurrentQuestion(state).id;
  state = questionnaireReducer(state, { type: "answer", questionId: id, value: -2 });
  expect(state.answers[id]).toBe(-2);
  expect(questionnaireReducer(state, { type: "restart", seed: 0.3 })).toEqual(
    createInitialQuestionnaireState(0.3)
  );
});

test("only restore a valid, complete question order with no skipped answers", () => {
  const state = createInitialQuestionnaireState(0.7);
  const next = questionnaireReducer(state, {
    type: "answer",
    questionId: state.questionOrder[0],
    value: 0,
  });
  const restore = (saved: unknown) => questionnaireReducer(state, { type: "restore", saved });
  expect(restore(next)).toEqual({ ...next, started: false });
  expect(restore({ ...next, answers: {} })).toBe(state);
  expect(restore({ ...next, questionOrder: Array(20).fill("MA1") })).toBe(state);
  expect(restore({ ...next, currentIndex: -1 })).toBe(state);
  expect(restore({ ...next, answers: { [state.questionOrder[0]]: 33 } })).toBe(state);
});
