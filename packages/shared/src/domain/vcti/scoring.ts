import { clamp } from "../../lib/utils";
import { dimensions, personalityProfiles } from "./data";
import { isValidAnswer, questions } from "./questions";
import type {
  AnswerMap,
  AssessmentResult,
  DimensionId,
  DimensionScore,
  PersonalityCode,
  ResultCode,
} from "./types";
import { DIMENSIONS, PERSONALITY_CODES } from "./types";

// Retain the original mean/variance wire format so published result links still work.
export const PRIOR_VARIANCE = 0.3;
export const N_QUESTIONS = 5;
export const MAX_REACHABLE_POSTERIOR = 3;
const priorWeight = N_QUESTIONS * PRIOR_VARIANCE;
const maxVariance = 10.8; // Largest sample variance of five answers in [-3, 3].
type Values = Record<DimensionId, number>;
type Scores = Record<DimensionId, DimensionScore>;
type Query = Pick<URLSearchParams, "get">;

function shrink(variance: number) {
  return priorWeight / (priorWeight + variance);
}

export function getUncertaintyRange(normalized: number, variance: number) {
  const purity = Math.abs(normalized) / MAX_REACHABLE_POSTERIOR;
  const spread = Math.sqrt(variance / N_QUESTIONS / shrink(variance)) / MAX_REACHABLE_POSTERIOR;
  return { start: purity - spread, end: purity + spread };
}

function score(id: DimensionId, mean: number, variance: number, tieRight: boolean): DimensionScore {
  const descriptor = dimensions.find((d) => d.id === id);
  if (!descriptor) throw new Error(`Unknown dimension: ${id}`);
  const normalized = clamp(mean, -3, 3);
  const leaning = normalized > 0 || (normalized === 0 && tieRight) ? "right" : "left";
  return {
    id,
    normalized,
    variance,
    leaning,
    raw: Math.round(normalized * N_QUESTIONS),
    posterior: normalized * shrink(variance),
    purity: Math.abs(normalized) / MAX_REACHABLE_POSTERIOR,
    letter: leaning === "left" ? descriptor.leftLetter : descriptor.rightLetter,
    isNeutral: Math.abs(normalized) < 0.5,
  };
}

function easterEgg(scores: Scores, answers: AnswerMap): ResultCode | null {
  const { MA, DV, RJ, CP } = scores;
  const all = Object.values(scores);
  if (
    all.every((d) => d.raw === 0) ||
    questions.every((q) => q.input === "choice" || answers[q.id] === 0)
  )
    return "VOID";
  if (all.every((d) => d.raw >= 12)) return "SING";
  if (all.every((d) => d.raw <= -12)) return "LEGEND";
  // A single funny response should never replace an otherwise unrelated profile.
  if (answers.RJ5 === 3 && answers.DV5 === 3 && RJ.raw >= 5 && DV.raw >= 5) return "SUDO";
  if (RJ.raw >= 9 && CP.raw >= 6 && answers.CP5 === 3) return "BUG";
  if (DV.raw >= 9 && MA.raw >= 7 && answers.DV5 === 3) return "HALL";
  return null;
}

function report(
  dimensionScores: Scores,
  special: ResultCode | null,
  answeredCount: number,
  answeredExtremes = 0
): AssessmentResult {
  const scores = DIMENSIONS.map((id) => dimensionScores[id]);
  const primaryCode = scores.map((d) => d.letter).join("") as PersonalityCode;
  const code = special ?? primaryCode;
  return {
    code,
    primaryCode,
    profile: personalityProfiles[code],
    primaryProfile: personalityProfiles[primaryCode],
    dimensionScores,
    answeredCount,
    answeredExtremes,
    completionRatio: answeredCount / questions.length,
    totalCount: questions.length,
    totalScoredQuestions: questions.length,
    vibeIndex: clamp(scores.reduce((sum, d) => sum + d.posterior, 0) / scores.length, -2, 2),
    neutralDimensions: scores.filter((d) => d.isNeutral).map((d) => d.id),
  };
}

export function calculateAssessment(answers: AnswerMap): AssessmentResult {
  const scores = {} as Scores;
  let count = 0;
  let extremes = 0;
  for (const id of DIMENSIONS) {
    const values: number[] = [];
    let tieRight = false;
    for (const q of questions) {
      const answer = answers[q.id];
      if (q.dimension !== id || !isValidAnswer(q, answer)) continue;
      if (q.input === "choice") tieRight = answer > 0;
      values.push(q.input === "likert" && q.direction === "left" ? -answer : answer);
      if (Math.abs(answer) === 3) extremes++;
    }
    const n = values.length;
    count += n;
    const mean = n ? values.reduce((a, b) => a + b, 0) / n : 0;
    const variance = n > 1 ? values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (n - 1) : 0;
    scores[id] = score(id, mean, variance, tieRight);
  }
  return report(
    scores,
    count === questions.length ? easterEgg(scores, answers) : null,
    count,
    extremes
  );
}

export function calculateAssessmentFromDimensionPosteriors(
  posteriors: Values,
  forcedCode?: ResultCode | null,
  variances?: Values,
  tieCode?: PersonalityCode
): AssessmentResult {
  const scores = {} as Scores;
  const primary = tieCode ?? forcedCode;
  for (const [index, dim] of dimensions.entries()) {
    const variance = clamp(variances?.[dim.id] ?? 1, 0, maxVariance);
    const mean = posteriors[dim.id] / shrink(variance);
    // Restore exact fifths after URL rounding, but preserve older continuous values.
    const nearest = Math.round(mean * N_QUESTIONS) / N_QUESTIONS;
    scores[dim.id] = score(
      dim.id,
      Math.abs(nearest - mean) < 0.005 ? nearest : mean,
      variance,
      primary?.[index] === dim.rightLetter
    );
  }
  return report(scores, forcedCode ?? null, questions.length);
}

export function serializeDimensionScores(result: AssessmentResult): string {
  const parts = DIMENSIONS.map((id) => {
    const s = result.dimensionScores[id];
    return `${id.toLowerCase()}=${s.posterior.toFixed(3)},${s.variance.toFixed(3)}`;
  });
  // The code carries scenario tie-breaks. Keep the underlying type for hidden reports.
  parts.push(`code=${result.code}`);
  if (result.code !== result.primaryCode) parts.push(`base=${result.primaryCode}`);
  return parts.join("&");
}

export interface ParsedDimensionScores {
  posteriors: Values;
  variances: Values;
}

export function parseDimensionScoresFromQuery(params: Query): ParsedDimensionScores | null {
  const posteriors = {} as Values;
  const variances = {} as Values;
  for (const id of DIMENSIONS) {
    const raw = params.get(id.toLowerCase());
    if (!raw) return null;
    const parts = raw.replace(/%2c/gi, ",").split(",");
    if (parts.length > 2 || parts.some((v) => !/^-?(?:\d+\.?\d*|\.\d+)$/.test(v))) return null;
    const posterior = Number(parts[0]);
    const variance = Number(parts[1] ?? 1);
    if (Math.abs(posterior) > 3 || variance < 0 || variance > maxVariance) return null;
    posteriors[id] = posterior;
    variances[id] = variance;
  }
  return { posteriors, variances };
}

export function parseResultCodeFromQuery(params: Query): ResultCode | null {
  const code = params.get("code");
  return code && Object.keys(personalityProfiles).includes(code) ? (code as ResultCode) : null;
}

export function readAssessment(params: Query, routeCode?: ResultCode): AssessmentResult | null {
  const parsed = parseDimensionScoresFromQuery(params);
  if (!parsed) return null;
  const code = routeCode ?? parseResultCodeFromQuery(params);
  const base = PERSONALITY_CODES.find((c) => c === params.get("base"));
  const result = calculateAssessmentFromDimensionPosteriors(
    parsed.posteriors,
    code,
    parsed.variances,
    base
  );
  // Early miniapp links carried the four dimension scores only.
  if (!code) {
    const { DV } = result.dimensionScores;
    const legacyCode = Object.values(result.dimensionScores).every(
      (s) => Math.abs(s.posterior) <= 0.5
    )
      ? "VOID"
      : DV.posterior >= 1.5 && result.vibeIndex >= 1
        ? "HALL"
        : null;
    if (legacyCode) return report(result.dimensionScores, legacyCode, questions.length);
  }
  return result;
}
