import type { ReactNode } from "react";
import type { PlanId } from "@kodiai/shared";
import { Button } from "../Button";
import { PlanBadge } from "../PlanBadge";
import styles from "./AppShell.module.css";

export type AppShellProps = {
  planId: PlanId | null;
  userName?: string;
  sidebar: ReactNode;
  children: ReactNode;
  onNewChat?: () => void;
  onPricing?: () => void;
  onSignOut?: () => void;
  onBrandClick?: () => void;
};

export function AppShell({
  planId,
  userName,
  sidebar,
  children,
  onNewChat,
  onPricing,
  onSignOut,
  onBrandClick,
}: AppShellProps) {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <button type="button" className={styles.brand} onClick={onBrandClick}>
          Коди.<span>АИ</span>
        </button>
        <div className={styles.headerRight}>
          {userName ? <span>{userName}</span> : null}
          <PlanBadge planId={planId} />
          {onPricing ? (
            <Button variant="ghost" onClick={onPricing}>
              Тарифы
            </Button>
          ) : null}
          {onSignOut ? (
            <Button variant="ghost" onClick={onSignOut}>
              Выйти
            </Button>
          ) : null}
        </div>
      </header>
      <div className={styles.body}>
        <aside className={styles.sidebar}>
          {onNewChat ? (
            <div className={styles.sidebarTop}>
              <Button onClick={onNewChat} style={{ width: "100%" }}>
                Новый чат
              </Button>
            </div>
          ) : null}
          {sidebar}
        </aside>
        <main className={styles.main}>{children}</main>
      </div>
    </div>
  );
}
