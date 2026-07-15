import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import type { PlanId, PlanLimits } from "@kodiai/shared";
import { Button, PlanCard } from "@kodiai/ui";
import { demoCheckout, fetchBillingMe, fetchPlans } from "../lib/api";
import styles from "./PricingPage.module.css";

export function PricingPage() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState<PlanLimits[]>([]);
  const [current, setCurrent] = useState<PlanId | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    void Promise.all([fetchPlans(), fetchBillingMe()])
      .then(([p, me]) => {
        setPlans(p.plans);
        setCurrent(me.planId);
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  async function onSelect(planId: PlanId) {
    setLoading(true);
    setError(undefined);
    try {
      await demoCheckout(planId);
      await navigate({ to: "/app" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка оформления");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Тарифы Коди.АИ</h1>
        <Button variant="ghost" onClick={() => void navigate({ to: "/app" })}>
          В кабинет
        </Button>
      </div>
      <p className={styles.note}>
        Демо-оплата: деньги не списываются. Тариф активируется сразу в аккаунте.
      </p>
      {error ? <p className={styles.error}>{error}</p> : null}
      <div className={styles.grid}>
        {plans.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            featured={plan.id === "advanced"}
            current={current === plan.id}
            loading={loading}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}
