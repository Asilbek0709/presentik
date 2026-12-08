"use client";

import { motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { texts } from "@/data/scenes";
import { cardVariants } from "@/lib/animations";
import type { Question } from "@/types";

interface Props {
  question: Question;
  onClose: () => void;
}

export function QuestionCard({ question, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });

    // В карточке один интерактивный элемент, поэтому Tab удерживает фокус на нём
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
      className="overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, pointerEvents: "none" }}
      transition={{ duration: 0.45 }}
      onClick={onClose}
    >
      <motion.div
        className="card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="card-category"
        aria-describedby="card-question"
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        onClick={(event) => event.stopPropagation()}
      >
        <svg className="card-star" viewBox="-50 -50 100 100" aria-hidden="true">
          <path d="M0 -46C2 -10 10 -2 46 0C10 2 2 10 0 46C-2 10 -10 2 -46 0C-10 -2 -2 -10 0 -46Z" />
        </svg>
        <p className="eyebrow">
          {texts.card.star} № {question.id}
        </p>
        <h2 id="card-category" className="card-title">
          {question.category}
        </h2>
        <span className="rule" aria-hidden="true" />
        <p id="card-question" className="card-question">
          {question.question}
        </p>
        <p className="card-note">{texts.card.note}</p>
        <button ref={closeRef} type="button" className="button" onClick={onClose}>
          <X size={16} strokeWidth={1.4} aria-hidden="true" />
          {texts.card.close}
        </button>
      </motion.div>
    </motion.div>
  );
}
