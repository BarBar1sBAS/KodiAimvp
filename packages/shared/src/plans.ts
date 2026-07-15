export const PLAN_IDS = ["basic", "advanced", "exclusive"] as const;
export type PlanId = (typeof PLAN_IDS)[number];

export type PlanLimits = {
  id: PlanId;
  name: string;
  priceLabel: string;
  messagesPerDay: number;
  maxTokens: number;
  description: string;
};

export const PLANS: Record<PlanId, PlanLimits> = {
  basic: {
    id: "basic",
    name: "Базовая",
    priceLabel: "299 ₽/мес",
    messagesPerDay: 20,
    maxTokens: 1024,
    description: "Разбор кода и короткие ответы для ежедневной учёбы.",
  },
  advanced: {
    id: "advanced",
    name: "Продвинутая",
    priceLabel: "699 ₽/мес",
    messagesPerDay: 100,
    maxTokens: 2048,
    description: "Больше сообщений и развёрнутые объяснения.",
  },
  exclusive: {
    id: "exclusive",
    name: "Эксклюзивная",
    priceLabel: "1499 ₽/мес",
    messagesPerDay: 500,
    maxTokens: 4096,
    description: "Максимальный лимит и длинный контекст диалога.",
  },
};

/** Trial when user has no active paid plan. */
export const TRIAL_MESSAGES_PER_DAY = 5;
