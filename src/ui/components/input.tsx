import type { ComponentProps } from "react";
import { clsx } from "clsx";
import styles from "./Input.module.scss";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input {...props} className={clsx(styles.input, className)} />;
}
