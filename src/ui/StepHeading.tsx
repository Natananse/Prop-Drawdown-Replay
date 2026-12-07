import styles from "./StepHeading.module.scss";

export function StepHeading({ step, title }: { step: number; title: string }) {
  return (
    <h3 className={styles.heading} id={`step-${step}`}>
      <span className={styles.number} aria-hidden="true">
        0{step}
      </span>
      <span className={styles.accessible}>Step {step}. </span>
      {title}
    </h3>
  );
}
