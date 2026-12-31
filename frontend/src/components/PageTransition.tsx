import type { ReactNode } from "react";
import { motion } from "motion/react";

const PAGE_EASE = [0.22, 1, 0.36, 1] as const;

export function PageTransition({
  children,
  variant = "lift",
}: {
  children: ReactNode;
  variant?: "lift" | "fade";
}) {
  if (variant === "fade") {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22, ease: PAGE_EASE }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.992 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.994 }}
      transition={{ duration: 0.3, ease: PAGE_EASE }}
      className="will-change-[opacity,transform]"
    >
      {children}
    </motion.div>
  );
}
