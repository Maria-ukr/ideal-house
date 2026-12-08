"use client";

import { LayoutGroup, motion, stagger, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

export function WorksLayoutGroup({ children }: { children: ReactNode }) {
  return <LayoutGroup id="works-projects">{children}</LayoutGroup>;
}

const popupVariants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: stagger(0.06, { startDelay: 0.05 }),
    },
  },
};

const popupItemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

const reducedPopupItemVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

export function WorksPopupReveal({ children }: { children: ReactNode }) {
  return (
    <motion.div
      variants={popupVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-1"
    >
      {children}
    </motion.div>
  );
}

export function WorksPopupItem({ children, className = "" }: { children: ReactNode; className?: string }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      variants={prefersReducedMotion ? reducedPopupItemVariants : popupItemVariants}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function WorksSharedElement({
  id,
  children,
  className = "",
}: {
  id: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div layoutId={id} className={className} transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}
