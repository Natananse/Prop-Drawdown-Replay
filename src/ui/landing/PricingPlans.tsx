import { ArrowUpRight } from "lucide-react";
import { PlanCards } from "./PlanCards";
import styles from "./PricingPlans.module.scss";

export function PricingPlans({ dedicated = false }: { dedicated?: boolean }) {
  return (
    <section
      id="pricing"
      className={dedicated ? styles.detail : styles.section}
      aria-label={dedicated ? "Available and planned pricing" : undefined}
      aria-labelledby={dedicated ? undefined : "pricing-title"}
      data-reveal
    >
      {!dedicated && (
        <div className={styles.heading}>
          <h2 id="pricing-title">Plans and pricing</h2>
          <a href="/pricing/">
            View pricing <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
      )}
      <PlanCards dedicated={dedicated} />
    </section>
  );
}
