"use client";

import clsx from "clsx";
import { motion, type HTMLMotionProps } from "motion/react";
import styles from "./Button.module.css";

type ButtonProps = HTMLMotionProps<"button"> & {
  variant?: "primary" | "secondary" | "quiet";
};

export function Button({ variant = "primary", className, type = "button", ...props }: ButtonProps) {
  return (
    <motion.button
      type={type}
      className={clsx(styles.button, className)}
      data-variant={variant}
      whileTap={variant === "quiet" ? { y: 1 } : { y: 5, scaleX: 1.03, scaleY: 0.94 }}
      transition={{ type: "spring", stiffness: 700, damping: 12 }}
      {...props}
    />
  );
}
