"use client";

import { motion, type Variants, type MotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

export interface MotionCardProps extends Omit<MotionProps, "variants"> {
  children: React.ReactNode;
  className?: string;
  variant?: "fade-up" | "fade-down" | "fade-left" | "fade-right" | "scale";
  delay?: number;
  duration?: number;
  once?: boolean;
  amount?: number;
  /** Render as span (for inline text) */
  as?: "div" | "span";
}

export function MotionCard({
  children,
  className,
  variant = "fade-up",
  delay = 0,
  duration = 0.5,
  once = true,
  amount = 0.1,
  as = "div",
  ...props
}: MotionCardProps) {
  const variantsMap: Record<string, Variants> = {
    "fade-up": {
      hidden: { opacity: 0, y: 40 },
      visible: { opacity: 1, y: 0, transition: { duration, delay } },
    },
    "fade-down": {
      hidden: { opacity: 0, y: -30 },
      visible: { opacity: 1, y: 0, transition: { duration, delay } },
    },
    "fade-left": {
      hidden: { opacity: 0, x: -40 },
      visible: { opacity: 1, x: 0, transition: { duration, delay } },
    },
    "fade-right": {
      hidden: { opacity: 0, x: 40 },
      visible: { opacity: 1, x: 0, transition: { duration, delay } },
    },
    scale: {
      hidden: { opacity: 0, scale: 0.9 },
      visible: { opacity: 1, scale: 1, transition: { duration, delay } },
    },
  };

  const MotionTag = as === "span" ? motion.span : motion.div;

  return (
    <MotionTag
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount }}
      variants={variantsMap[variant]}
      className={cn(className)}
      {...props}
    >
      {children}
    </MotionTag>
  );
}

/** Wrap children with staggered animation — each child gets incrementing delay */
export function StaggerContainer({
  children,
  className,
  gap = 0.1,
}: {
  children: React.ReactNode;
  className?: string;
  gap?: number;
}) {
  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: gap },
    },
  };

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.05 }}
      variants={containerVariants}
      className={className}
    >
      {children}
    </motion.div>
  );
}
