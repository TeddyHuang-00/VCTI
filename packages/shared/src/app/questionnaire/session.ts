import type { AnswerMap, AssessmentResult, Question } from "../../domain/vcti";
import { calculateAssessment, isValidAnswer, questionnaireQuestions } from "../../domain/vcti";

export interface QuestionnaireState {
  currentIndex: number;
  answers: AnswerMap;
  started: boolean;
  completed: boolean;
  questionOrder: string[];
}

export type QuestionnaireAction =
  | { type: "start" }
  | { type: "restore"; saved: unknown }
  | { type: "answer"; questionId: string; value: number }
  | { type: "prev" }
  | { type: "next" }
  | { type: "restart"; seed?: number }
  | { type: "jump"; index: number };

function shuffleQuestionIds(seed = Math.random()) {
  let randomSeed = Math.abs(Math.floor(seed * 1_000_000)) || 1;
  function shuffle(ids: string[]) {
    for (let index = ids.length - 1; index > 0; index--) {
      randomSeed = (randomSeed * 48271) % 0x7fffffff;
      const other = randomSeed % (index + 1);
      [ids[index], ids[other]] = [ids[other], ids[index]];
    }
    return ids;
  }

  // Each block ends with a concrete decision after four shorter statements.
  const byInput = (input: Question["input"]) =>
    shuffle(questionnaireQuestions.filter((q) => q.input === input).map((q) => q.id));
  const statements = byInput("likert");
  return byInput("choice").flatMap((id) => [...statements.splice(0, 4), id]);
}

export function createInitialQuestionnaireState(seed?: number): QuestionnaireState {
  return {
    currentIndex: 0,
    answers: {},
    started: false,
    completed: false,
    questionOrder: shuffleQuestionIds(seed),
  };
}

export const initialQuestionnaireState: QuestionnaireState = createInitialQuestionnaireState();

export function questionnaireReducer(
  state: QuestionnaireState,
  action: QuestionnaireAction
): QuestionnaireState {
  switch (action.type) {
    case "restore":
      return restoreSession(action.saved) ?? state;
    case "start":
      return { ...state, started: true };
    case "answer": {
      const current = getCurrentQuestion(state);
      if (
        (state.completed && state.answers[current.id] === action.value) ||
        current.id !== action.questionId ||
        !isValidAnswer(current, action.value)
      )
        return state;
      const answers = {
        ...state.answers,
        [action.questionId]: action.value,
      };
      const isLastQuestion = state.currentIndex >= state.questionOrder.length - 1;
      return {
        ...state,
        answers,
        started: true,
        completed: isLastQuestion && canCompleteQuestionnaire({ ...state, answers }),
        currentIndex: isLastQuestion ? state.currentIndex : state.currentIndex + 1,
      };
    }
    case "prev":
      return {
        ...state,
        completed: false,
        currentIndex: Math.max(state.currentIndex - 1, 0),
      };
    case "next": {
      if (
        state.currentIndex >= state.questionOrder.length - 1 ||
        state.answers[getCurrentQuestion(state).id] === undefined
      )
        return state;
      return { ...state, currentIndex: state.currentIndex + 1 };
    }
    case "restart":
      return createInitialQuestionnaireState(action.seed);
    case "jump":
      if (
        !Number.isInteger(action.index) ||
        action.index < 0 ||
        action.index >= state.questionOrder.length ||
        state.questionOrder.slice(0, action.index).some((id) => state.answers[id] === undefined)
      )
        return state;
      return { ...state, completed: false, currentIndex: action.index };
    default:
      return state;
  }
}

export function getCurrentQuestion(state: QuestionnaireState): Question {
  const questionId = state.questionOrder[state.currentIndex];
  const question = questionnaireQuestions.find((item) => item.id === questionId);
  if (!question) {
    throw new Error(`Unknown question id in order: ${questionId}`);
  }
  return question;
}

export function getQuestionnaireProgress(state: QuestionnaireState) {
  const answered = state.questionOrder.filter(
    (questionId) => state.answers[questionId] !== undefined
  ).length;
  return {
    answered,
    total: state.questionOrder.length,
    ratio: answered / state.questionOrder.length,
  };
}

export function canCompleteQuestionnaire(state: QuestionnaireState) {
  return questionnaireQuestions.every((q) => isValidAnswer(q, state.answers[q.id]));
}

export function getAssessmentFromState(state: QuestionnaireState): AssessmentResult {
  return calculateAssessment(state.answers);
}

// Stored progress can come from an older app version or a partially written entry.
export function restoreSession(value: unknown): QuestionnaireState | null {
  if (!value || typeof value !== "object") return null;
  const { questionOrder, answers, currentIndex } = value as QuestionnaireState;
  if (
    !Array.isArray(questionOrder) ||
    new Set(questionOrder).size !== questionnaireQuestions.length ||
    questionOrder.length !== questionnaireQuestions.length ||
    !answers ||
    typeof answers !== "object" ||
    !Number.isInteger(currentIndex) ||
    currentIndex < 0 ||
    currentIndex >= questionOrder.length
  )
    return null;
  const clean: AnswerMap = {};
  for (const [index, id] of questionOrder.entries()) {
    const question = questionnaireQuestions.find((q) => q.id === id);
    if (!question) return null;
    if (answers[id] === undefined && index >= currentIndex) continue;
    if (!isValidAnswer(question, answers[id])) return null;
    clean[id] = answers[id];
  }
  return { questionOrder, answers: clean, currentIndex, started: false, completed: false };
}
