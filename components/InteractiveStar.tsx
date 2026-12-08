"use client";

import type { CSSProperties, Ref } from "react";
import type { Point, Question } from "@/types";

interface Props {
  question: Question;
  wide: Point;
  tall: Point;
  visited: boolean;
  active: boolean;
  ref?: Ref<HTMLButtonElement>;
  onOpen: () => void;
}

export function InteractiveStar({ question, wide, tall, visited, active, ref, onOpen }: Props) {
  const style = {
    "--x": `${wide.x}%`,
    "--y": `${wide.y}%`,
    "--xt": `${tall.x}%`,
    "--yt": `${tall.y}%`,
    "--delay": `${question.id * -0.9}s`,
  } as CSSProperties;

  return (
    <button
      ref={ref}
      type="button"
      className="star"
      style={style}
      data-visited={visited}
      data-active={active}
      aria-haspopup="dialog"
      aria-label={`Звезда ${question.id}: ${question.category}${visited ? " (открыта)" : ""}`}
      onClick={onOpen}
    >
      <span className="star-body" aria-hidden="true">
        <span className="star-halo" />
        <span className="star-ring" />
        <svg viewBox="-50 -50 100 100" className="star-shape">
          <path d="M0 -46C2 -10 10 -2 46 0C10 2 2 10 0 46C-2 10 -10 2 -46 0C-10 -2 -2 -10 0 -46Z" />
          <circle r="7" />
        </svg>
      </span>
      <span className="star-label" aria-hidden="true">
        {question.category}
      </span>
    </button>
  );
}
