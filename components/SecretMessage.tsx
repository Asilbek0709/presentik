"use client";

import { motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { texts } from "@/data/scenes";
import { cardVariants, fadeUp } from "@/lib/animations";

/** Письмо, которое открывается, если коснуться «той самой» звезды на последнем экране. */
export function SecretMessage({ onClose }: { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // preventScroll: длинное письмо должно открываться с начала, а не с кнопки внизу
    closeRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab") {
        event.preventDefault();
        closeRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <motion.div
      className="overlay overlay-letter"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, pointerEvents: "none" }}
      transition={{ duration: 0.45 }}
    >
      <motion.div
        className="card letter"
        role="dialog"
        aria-modal="true"
        aria-label={texts.secret.label}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        {texts.secret.paragraphs.map((paragraph, i) => (
          <motion.p key={i} variants={fadeUp} initial="hidden" animate="visible" custom={0.7 + i * 0.5}>
            {paragraph}
          </motion.p>
        ))}
        <button ref={closeRef} type="button" className="button" onClick={onClose}>
          <X size={16} strokeWidth={1.4} aria-hidden="true" />
          {texts.secret.close}
        </button>
      </motion.div>
    </motion.div>
  );
}
