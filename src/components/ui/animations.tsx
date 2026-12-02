"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/** Pulsing decorative background blob */
export function MotionBlob({
  className,
  delay = 0,
  duration = 8,
}: {
  className?: string;
  delay?: number;
  duration?: number;
}) {
  return (
    <motion.div
      animate={{
        scale: [1, 1.15, 1],
        opacity: [0.3, 0.5, 0.3],
        x: [0, 30, 0],
        y: [0, -20, 0],
      }}
      transition={{ duration, repeat: Infinity, ease: "easeInOut", delay }}
      className={cn("pointer-events-none", className)}
    />
  );
}

/** Icon that rotates / scales on hover */
export function MotionIcon({
  children,
  className,
  rotate = 360,
  scale = 1.1,
}: {
  children: React.ReactNode;
  className?: string;
  rotate?: number;
  scale?: number;
}) {
  return (
    <motion.div
      whileHover={{ rotate, scale }}
      transition={{ type: "spring", stiffness: 200, damping: 10 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Spring-in animated number / big text on scroll */
export function MotionNumber({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 200, damping: 12, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Small emoji/text that wiggles periodically */
export function MotionWiggle({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.span
      animate={{ rotate: [0, 10, -10, 0] }}
      transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
      className={className}
    >
      {children}
    </motion.span>
  );
}

/** Scale-in on hover, used for buttons */
export function MotionHover({
  children,
  className,
  scale = 1.05,
}: {
  children: React.ReactNode;
  className?: string;
  scale?: number;
}) {
  return (
    <motion.div
      whileHover={{ scale }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 300, damping: 18 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
