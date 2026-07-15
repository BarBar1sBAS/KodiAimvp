import { z } from "zod";

export const FINDING_LEVELS = ["critical", "warning", "style", "tip"] as const;
export type FindingLevel = (typeof FINDING_LEVELS)[number];

export const FINDING_LEVEL_LABELS: Record<FindingLevel, string> = {
  critical: "Критично",
  warning: "Предупреждение",
  style: "Стиль",
  tip: "Совет",
};

export const findingSchema = z.object({
  level: z.enum(FINDING_LEVELS),
  title: z.string().min(1).max(200),
  why: z.string().min(1).max(2000),
});

export const analysisResultSchema = z.object({
  summary: z.string().min(1).max(4000),
  fixedCode: z.string().min(1).max(50000),
  findings: z.array(findingSchema).max(40),
});

export type Finding = z.infer<typeof findingSchema>;
export type AnalysisResult = z.infer<typeof analysisResultSchema>;

export const analyzeSchema = z.object({
  code: z.string().trim().min(1).max(50000),
  language: z.string().trim().max(40).optional(),
});

export type AnalyzeInput = z.infer<typeof analyzeSchema>;

export const QUICK_ASK_CHIPS = [
  "Почему это ошибка?",
  "Объясни проще",
  "Как это исправить самому?",
  "Что здесь главное?",
] as const;
