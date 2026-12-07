import { ArrowRight, Check, Layers2 } from "lucide-react";
import { Button } from "../components/button";
import styles from "./PlanCards.module.scss";

const features = [
  "Three loss limit rules",
  "CSV import or pasted balances",
  "Breach timeline and chart",
  "CSV and PNG downloads",
];

export function PlanCards({ dedicated }: { dedicated: boolean }) {
  const PlanHeading = dedicated ? "h2" : "h3";
  return (
    <div className={styles.plans}>
      <article className={styles.free} aria-labelledby="plan-free">
        <PlanHeading className={styles.name} id="plan-free">
          Free
        </PlanHeading>
        <p className={styles.price}>
          <strong>$0</strong>
          <span>per month</span>
        </p>
        <ul className={styles.features}>
          {features.map((feature) => (
            <li key={feature}>
              <Check aria-hidden="true" />
              {feature}
            </li>
          ))}
        </ul>
        <Button asChild>
          <a href={dedicated ? "/#tool" : "#tool"}>
            Open replay <ArrowRight aria-hidden="true" />
          </a>
        </Button>
      </article>
      <article className={styles.pro} aria-labelledby="plan-pro">
        <div className={styles.proTop}>
          <PlanHeading className={styles.name} id="plan-pro">
            Pro
          </PlanHeading>
          <Layers2 aria-hidden="true" />
        </div>
        <p className={styles.planned}>Planned</p>
        <p className={styles.proCopy}>
          Features and pricing are still being decided.
        </p>
      </article>
    </div>
  );
}
