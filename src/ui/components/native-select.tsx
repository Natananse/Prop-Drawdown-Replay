import type { ComponentProps } from "react";
import { ChevronDown } from "lucide-react";
import { clsx } from "clsx";
import styles from "./NativeSelect.module.scss";

export function NativeSelect({
  className,
  ...props
}: ComponentProps<"select">) {
  return (
    <div className={styles.wrapper}>
      <select {...props} className={clsx(styles.select, className)} />
      <ChevronDown className={styles.arrow} aria-hidden="true" />
    </div>
  );
}
