import type { ComponentProps } from "react";
import { clsx } from "clsx";
import styles from "./Table.module.scss";

export function Table({ className, ...props }: ComponentProps<"table">) {
  return (
    <div className={styles.wrapper}>
      <table {...props} className={clsx(styles.table, className)} />
    </div>
  );
}

export function TableHead(props: ComponentProps<"th">) {
  return <th {...props} />;
}
export function TableCell(props: ComponentProps<"td">) {
  return <td {...props} />;
}
export function TableHeader(props: ComponentProps<"thead">) {
  return <thead {...props} />;
}
export function TableBody(props: ComponentProps<"tbody">) {
  return <tbody {...props} />;
}
export function TableRow(props: ComponentProps<"tr">) {
  return <tr {...props} />;
}
