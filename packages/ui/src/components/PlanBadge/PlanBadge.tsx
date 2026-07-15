import type { PlanId } from "@kodiai/shared";
import { PLANS } from "@kodiai/shared";
import styles from "./PlanBadge.module.css";

export type PlanBadgeProps = {
  planId: PlanId | null;
};

export function PlanBadge({ planId }: PlanBadgeProps) {
  if (!planId) {
    return <span className={`${styles.badge} ${styles.trial}`}>Пробный</span>;
  }
  return (
    <span className={`${styles.badge} ${styles[planId]}`}>{PLANS[planId].name}</span>
  );
}
