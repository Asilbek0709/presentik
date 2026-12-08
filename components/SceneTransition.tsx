"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";
import { sceneVariants } from "@/lib/animations";

interface Props {
  label: string;
  className?: string;
  /** Переносить фокус на сцену при появлении (для клавиатуры и экранных читалок). */
  autoFocus?: boolean;
  children: ReactNode;
}

export function SceneTransition({ label, className = "", autoFocus = true, children }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (autoFocus) ref.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  return (
    <motion.section
      ref={ref}
      tabIndex={-1}
      aria-label={label}
      className={`scene ${className}`}
      variants={sceneVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      {children}
    </motion.section>
  );
}
