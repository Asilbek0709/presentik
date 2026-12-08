"use client";

import { motion } from "framer-motion";
import { Sparkle } from "lucide-react";
import { texts } from "@/data/scenes";
import { fadeUp } from "@/lib/animations";
import { SceneTransition } from "./SceneTransition";

interface Props {
  warping: boolean;
  autoFocus: boolean;
  onOpen: () => void;
}

export function IntroScene({ warping, autoFocus, onOpen }: Props) {
  return (
    <SceneTransition label={texts.intro.eyebrow} className="scene-center" autoFocus={autoFocus}>
      <motion.div
        className="stack"
        animate={warping ? { opacity: 0, scale: 1.12 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeIn" }}
        inert={warping}
      >
        <motion.p className="eyebrow" variants={fadeUp} initial="hidden" animate="visible" custom={0.3}>
          {texts.intro.eyebrow}
        </motion.p>
        <motion.h1 className="headline" variants={fadeUp} initial="hidden" animate="visible" custom={0.8}>
          {texts.intro.text}
        </motion.h1>
        <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={1.8}>
          <button type="button" className="button" onClick={onOpen}>
            <Sparkle size={16} strokeWidth={1.4} aria-hidden="true" />
            {texts.intro.button}
          </button>
        </motion.div>
      </motion.div>
    </SceneTransition>
  );
}
