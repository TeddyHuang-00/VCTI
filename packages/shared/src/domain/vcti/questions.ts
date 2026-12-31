import type { DimensionId, Question } from "./types";

function statement(
  id: string,
  dimension: DimensionId,
  direction: "left" | "right",
  prompt: string
): Question {
  return { id, dimension, direction, prompt, input: "likert" };
}

export const questions: Question[] = [
  statement("MA1", "MA", "left", "新功能的第一版，我习惯自己写出主流程，再请 AI 补细节。"),
  statement("MA2", "MA", "right", "需求明确时，我会让 AI 直接修改项目中的多个文件。"),
  statement("MA3", "MA", "left", "AI 写的实现偏离预期时，我通常接手改代码。"),
  statement("MA4", "MA", "right", "遇到重复的改动，我习惯给出一个示例，让 AI 完成其余部分。"),
  statement("DV1", "DV", "right", "接触陌生的工具时，我通常先改几处示例，观察效果。"),
  statement("DV2", "DV", "left", "修好一个偶发错误后，我还想弄清它为什么只在某些时候出现。"),
  statement("DV3", "DV", "right", "只要输入和输出符合预期，我可以暂时把一个模块当作黑盒。"),
  statement("DV4", "DV", "left", "排查性能问题时，我习惯先画出数据在系统里的流向。"),
  statement("RJ1", "RJ", "left", "修改表单后，我会特意试一下空输入、超长文本和连续点击。"),
  statement("RJ2", "RJ", "right", "做内部工具时，主要流程跑通了，我就愿意交给同事试用。"),
  statement("RJ3", "RJ", "right", "风险较低的改动，我习惯先小范围发布，再根据反馈调整。"),
  statement("RJ4", "RJ", "left", "修复一个问题时，我通常会留下一个能复现它的自动化测试。"),
  statement("CP1", "CP", "right", "安排下一个版本时，我会优先处理用户经常绕弯的那一步。"),
  statement("CP2", "CP", "left", "即使用户看不到差别，我也愿意花时间统一项目里的命名和接口。"),
  statement("CP3", "CP", "right", "验证一个想法时，我会先交付只覆盖核心需求的小版本。"),
  statement("CP4", "CP", "left", "两处功能出现相似的实现时，我倾向于先整理出可复用的模块。"),
  {
    id: "MA5",
    dimension: "MA",
    input: "choice",
    prompt: "需要把一批旧接口迁到新格式。你会怎样分工？",
    choices: [
      { value: -3, label: "自己写迁移脚本，批量执行" },
      { value: 1, label: "写一个样例，让 AI 迁移剩下的接口" },
      { value: -1, label: "请 AI 列出受影响的接口，自己动手改" },
      { value: 3, label: "说明新格式，让 AI 自行定位并修改" },
    ],
  },
  {
    id: "DV5",
    dimension: "DV",
    input: "choice",
    prompt: "换了一个配置，页面突然快了一倍。你接下来会做什么？",
    choices: [
      { value: 1, label: "换几组参数，找出表现最好的组合" },
      { value: -3, label: "跟进源码，确认省掉了哪一步计算" },
      { value: 3, label: "先记下有效配置，继续手头的工作" },
      { value: -1, label: "看配置文档，弄清它的适用条件" },
    ],
  },
  {
    id: "RJ5",
    dimension: "RJ",
    input: "choice",
    prompt: "演示前十分钟，预览环境偶尔白屏。你会怎么处理？",
    choices: [
      { value: -1, label: "重复走几遍演示流程，准备备用版本" },
      { value: 3, label: "重启环境，恢复后按原计划演示" },
      { value: -3, label: "切回已验证的版本，保留现场排查" },
      { value: 1, label: "避开出错的路径，先展示核心功能" },
    ],
  },
  {
    id: "CP5",
    dimension: "CP",
    input: "choice",
    prompt: "版本提前半天做完了。你最想用这段时间做什么？",
    choices: [
      { value: 3, label: "找两位用户试用，现场调整流程" },
      { value: -1, label: "补上关键模块的维护说明" },
      { value: 1, label: "打磨新用户第一次看到的空白页" },
      { value: -3, label: "拆开那个越来越难改的大文件" },
    ],
  },
];

export const likertLabels = [
  { value: -3, label: "完全不符" },
  { value: -2, label: "不太符合" },
  { value: -1, label: "略不符合" },
  { value: 0, label: "说不准" },
  { value: 1, label: "有点符合" },
  { value: 2, label: "比较符合" },
  { value: 3, label: "完全符合" },
] as const;

export function isValidAnswer(question: Question, value: unknown): value is number {
  if (typeof value !== "number" || !Number.isInteger(value)) return false;
  return question.input === "likert"
    ? Math.abs(value) <= 3
    : question.choices.some((choice) => choice.value === value);
}
