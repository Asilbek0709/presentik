"use client";

import { AnimatePresence, MotionConfig } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { WARP_DURATION } from "@/data/scenes";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { SceneId } from "@/types";
import { ConstellationScene } from "./ConstellationScene";
import { FinalScene } from "./FinalScene";
import { IntroScene } from "./IntroScene";
import { MusicToggle } from "./MusicToggle";
import { ShootingStar } from "./ShootingStar";
import { StarField } from "./StarField";
import { UniverseScene } from "./UniverseScene";

/** Порядок сцен и всё состояние путешествия. Ничего не сохраняется и никуда не отправляется. */
export function Experience() {
  const [scene, setScene] = useState<SceneId>("intro");
  const [warping, setWarping] = useState(false);
  const [visited, setVisited] = useState<number[]>([]);
  const [replayed, setReplayed] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!warping) return;
    const timer = window.setTimeout(
      () => {
        setScene("universe");
        setWarping(false);
      },
      reducedMotion ? 350 : WARP_DURATION,
    );
    return () => window.clearTimeout(timer);
  }, [warping, reducedMotion]);

  const visit = useCallback((id: number) => {
    setVisited((current) => (current.includes(id) ? current : [...current, id]));
  }, []);

  const replay = () => {
    setVisited([]);
    setReplayed(true);
    setScene("intro");
  };

  return (
    <MotionConfig reducedMotion="user">
      <StarField scene={scene} warping={warping} reducedMotion={reducedMotion} />
      <MusicToggle />
      <main className="stage">
        <AnimatePresence mode="wait">
          {scene === "intro" && (
            <IntroScene key="intro" warping={warping} autoFocus={replayed} onOpen={() => setWarping(true)} />
          )}
          {scene === "universe" && (
            <UniverseScene key="universe" visited={visited} onVisit={visit} onContinue={() => setScene("shooting")} />
          )}
          {scene === "shooting" && (
            <ShootingStar key="shooting" reducedMotion={reducedMotion} onContinue={() => setScene("constellation")} />
          )}
          {scene === "constellation" && (
            <ConstellationScene
              key="constellation"
              reducedMotion={reducedMotion}
              onContinue={() => setScene("final")}
            />
          )}
          {scene === "final" && <FinalScene key="final" onReplay={replay} />}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}
