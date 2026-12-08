"use client";

import type { HTMLMotionProps, Variants } from "motion/react";
import { motion, stagger, useReducedMotion } from "motion/react";

import { cn } from "@/src/lib/utils";

const revealItemVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

const pageLoadVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: stagger(0.1, { startDelay: 0.08 }),
    },
  },
};

const reducedMotionVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

type RevealProps = Omit<HTMLMotionProps<"div">, "children"> & {
  children: React.ReactNode;
};

export function PageLoadReveal({ children, className, ...props }: RevealProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      className={cn(className)}
      variants={prefersReducedMotion ? reducedMotionVariants : pageLoadVariants}
      initial="hidden"
      animate="visible"
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function RevealItem({ children, className, ...props }: RevealProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      className={cn(className)}
      variants={prefersReducedMotion ? reducedMotionVariants : revealItemVariants}
      transition={{ duration: 0.65, ease: "easeOut" }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

type ScrollRevealProps = RevealProps & {
  delay?: number;
  amount?: number;
};

export function ScrollReveal({
  children,
  className,
  delay = 0,
  amount = 0.2,
  ...props
}: ScrollRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      className={cn(className)}
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease: "easeOut" }}
      viewport={{ once: true, amount }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
