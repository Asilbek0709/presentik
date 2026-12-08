"use client";

import { useMemo, useRef } from "react";
import { useStarField } from "@/hooks/useStarField";
import type { SceneId } from "@/types";

const SCENES: SceneId[] = ["intro", "universe", "shooting", "constellation", "final"];

interface Props {
  scene: SceneId;
  warping: boolean;
  reducedMotion: boolean;
}

export function StarField({ scene, warping, reducedMotion }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const options = useMemo(
    () => ({ warping, expanded: scene !== "intro", reducedMotion }),
    [scene, warping, reducedMotion],
  );
  useStarField(ref, options);

  return (
    <div className="sky" aria-hidden="true">
      {/* У каждой сцены своя туманность: слои плавно сменяют друг друга */}
      {SCENES.map((id) => (
        <div key={id} className={`nebula nebula-${id}`} data-on={scene === id} />
      ))}
      <canvas ref={ref} className="sky-canvas" />
      <div className="vignette" />
    </div>
  );
}
