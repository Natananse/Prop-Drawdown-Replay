import type { ReactNode } from "react";
export function StepHeading({
  step,
  title,
  children,
}: {
  step: number;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="step-heading">
      <span className="step-number" aria-hidden="true">
        0{step}
      </span>
      <h2 id={`step-${step}`}>
        <span className="sr-only">Step {step}. </span>
        {title}
      </h2>
      {children}
    </div>
  );
}
