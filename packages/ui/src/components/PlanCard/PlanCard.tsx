import type { PlanLimits } from "@kodiai/shared";
import { Button } from "../Button";
import styles from "./PlanCard.module.css";

export type PlanCardProps = {
  plan: PlanLimits;
  featured?: boolean;
  current?: boolean;
  loading?: boolean;
  onSelect: (planId: PlanLimits["id"]) => void;
};

export function PlanCard({ plan, featured, current, loading, onSelect }: PlanCardProps) {
  return (
    <article className={[styles.card, featured ? styles.featured : ""].filter(Boolean).join(" ")}>
      <h3 className={styles.name}>{plan.name}</h3>
      <p className={styles.price}>{plan.priceLabel}</p>
      <p className={styles.desc}>{plan.description}</p>
      <p className={styles.meta}>{plan.messagesPerDay} сообщений / сутки</p>
      <Button
        disabled={current || loading}
        onClick={() => onSelect(plan.id)}
        variant={featured ? "primary" : "ghost"}
      >
        {current ? "Текущий тариф" : "Оформить (демо)"}
      </Button>
    </article>
  );
}
