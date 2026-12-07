import type { ComponentProps } from "react";
import { clsx } from "clsx";
import { Slot } from "radix-ui";
import styles from "./Button.module.scss";

type ButtonProps = ComponentProps<"button"> & {
  asChild?: boolean;
  variant?: "default" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
};

export function Button({
  asChild,
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonProps) {
  const Element = asChild ? Slot.Root : "button";
  return (
    <Element
      {...props}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={clsx(styles.button, className)}
    />
  );
}
