import type { ComponentProps } from "react";
import { clsx } from "clsx";
import styles from "./Textarea.module.scss";

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea {...props} className={clsx(styles.textarea, className)} />;
}
