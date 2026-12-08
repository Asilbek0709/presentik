import type { Variants } from "framer-motion";

export const EASE = [0.22, 1, 0.36, 1] as const;

export const sceneVariants: Variants = {
  hidden: { opacity: 0, scale: 0.985 },
  visible: { opacity: 1, scale: 1, transition: { duration: 1.1, ease: EASE } },
  exit: { opacity: 0, scale: 1.015, transition: { duration: 0.6, ease: "easeIn" } },
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 1.1, delay, ease: EASE },
  }),
};

export const cardVariants: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.96 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, delay: 0.4, ease: EASE } },
  exit: { opacity: 0, y: 12, scale: 0.98, transition: { duration: 0.3 } },
};
