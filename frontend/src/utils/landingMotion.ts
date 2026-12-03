import type { Variants } from 'motion/react';

export const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

export const VIEWPORT_CONFIG = {
  once: true,
  amount: 0.18,
} as const;

export const staggerContainer = (staggerChildren = 0.09, delayChildren = 0.04): Variants => ({
  hidden: {},
  visible: {
    transition: {
      staggerChildren,
      delayChildren,
    },
  },
});

export const fadeUpItem = (distance = 14, duration = 0.55): Variants => ({
  hidden: { opacity: 0, y: distance },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration,
      ease: SMOOTH_EASE,
    },
  },
});

export const fadeScaleItem = (duration = 0.6): Variants => ({
  hidden: { opacity: 0, y: 16, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration,
      ease: SMOOTH_EASE,
    },
  },
});
