"use client";

import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { texts } from "@/data/scenes";
import { fadeUp } from "@/lib/animations";
import { ConstellationArt } from "./ConstellationScene";
import { SceneTransition } from "./SceneTransition";
import { TheStar } from "./TheStar";

export function FinalScene({ onReplay }: { onReplay: () => void }) {
  const appear = (delay: number) => ({
    variants: fadeUp,
    initial: "hidden",
    animate: "visible",
    custom: delay,
  });

  return (
    <SceneTransition label={texts.final.label} className="final">
      {/* Созвездие из предыдущей сцены остаётся на небе едва заметным воспоминанием */}
      <div className="final-memory">
        <ConstellationArt animate={false} />
      </div>
      <div className="stack final-body">
        {/* «Та самая» звезда остаётся и на последнем экране */}
        <motion.svg className="final-star" viewBox="-50 -50 100 100" aria-hidden="true" {...appear(0.2)}>
          <TheStar />
        </motion.svg>
        <motion.h2 className="headline" {...appear(0.6)}>
          {texts.final.message}
        </motion.h2>
        <motion.span className="rule" aria-hidden="true" {...appear(1.8)} />
        <motion.p className="wishes" {...appear(2.3)}>
          {texts.final.wishes}
        </motion.p>
        <motion.div {...appear(3.4)}>
          <button type="button" className="button button-quiet" onClick={onReplay}>
            <RotateCcw size={15} strokeWidth={1.4} aria-hidden="true" />
            {texts.final.replay}
          </button>
        </motion.div>
      </div>
      <motion.footer className="signature" lang="en" {...appear(3)}>
        {texts.final.signature}
      </motion.footer>
    </SceneTransition>
  );
}
