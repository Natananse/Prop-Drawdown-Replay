import { FileSpreadsheet, SlidersHorizontal, ChartSpline } from "lucide-react";
import styles from "./HowItWorks.module.scss";

const steps = [
  {
    title: "Choose rules",
    description:
      "Set your starting balance, loss allowance, and when the limit moves.",
    icon: SlidersHorizontal,
  },
  {
    title: "Add your numbers",
    description:
      "Drop in a CSV or paste the date, time, and balance for each entry.",
    icon: FileSpreadsheet,
  },
  {
    title: "See what happened",
    description:
      "Check the chart and timeline for the first balance at or below your limit.",
    icon: ChartSpline,
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-title"
      className={styles.guide}
      data-reveal
    >
      <h2 id="how-title" className={styles.title}>
        How it works
      </h2>
      <ol className={styles.steps}>
        {steps.map(({ title, description, icon: Icon }, index) => (
          <li key={title} className={styles.step}>
            <div className={styles.stepTop} aria-hidden="true">
              <Icon />
              <span>{String(index + 1).padStart(2, "0")}</span>
            </div>
            <h3>{title}</h3>
            <p>{description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
