"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { constellation, texts } from "@/data/scenes";
import { fadeUp } from "@/lib/animations";
import { SceneTransition } from "./SceneTransition";

const START = 0.8;
const STEP = 0.36;

/** Момент, когда до узла доходит первая линия. */
const nodeDelay = (index: number) => {
  const edge = constellation.edges.findIndex(([from, to]) => from === index || to === index);
  if (edge < 0) return START;
  return START + (edge + (constellation.edges[edge][1] === index ? 1 : 0)) * STEP;
};

/** Рисунок созвездия с кольцами астролябии. Используется и в финале — уже без анимации. */
export function ConstellationArt({ animate }: { animate: boolean }) {
  const { nodes, edges } = constellation;
  return (
    <svg className="constellation" viewBox="0 0 600 600" aria-hidden="true">
      <defs>
        <radialGradient id="node-glow">
          <stop offset="0%" stopColor="#F5F3FF" stopOpacity="0.9" />
          <stop offset="25%" stopColor="#B9A4FF" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#8AA8FF" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g className="astrolabe">
        <circle cx="300" cy="300" r="286" />
        <circle cx="300" cy="300" r="276" className="astrolabe-ticks" />
        <circle cx="300" cy="300" r="212" strokeDasharray="1 9" />
        <ellipse cx="300" cy="300" rx="286" ry="108" transform="rotate(-24 300 300)" />
      </g>

      {edges.map(([from, to], i) => (
        <motion.line
          key={`${from}-${to}`}
          className="constellation-line"
          x1={nodes[from].x}
          y1={nodes[from].y}
          initial={
            animate
              ? { x2: nodes[from].x, y2: nodes[from].y, opacity: 0 }
              : { x2: nodes[to].x, y2: nodes[to].y, opacity: 1 }
          }
          animate={{ x2: nodes[to].x, y2: nodes[to].y, opacity: 1 }}
          transition={{ delay: animate ? START + i * STEP : 0, duration: STEP * 1.5, ease: "easeInOut" }}
        />
      ))}

      {nodes.map((node, i) => (
        <motion.g
          key={i}
          initial={{ opacity: animate ? 0.18 : 1 }}
          animate={{ opacity: 1 }}
          transition={{ delay: animate ? nodeDelay(i) : 0, duration: 0.8 }}
        >
          <circle
            className="node-glow"
            style={{ animationDelay: `${i * -0.7}s` }}
            cx={node.x}
            cy={node.y}
            r={node.size * 5}
            fill="url(#node-glow)"
          />
          <circle cx={node.x} cy={node.y} r={node.size * 0.65} fill="#F5F3FF" />
          {node.size >= 6 && (
            <path
              className="node-rays"
              d={`M${node.x - 17} ${node.y}H${node.x + 17}M${node.x} ${node.y - 17}V${node.y + 17}`}
            />
          )}
        </motion.g>
      ))}
    </svg>
  );
}

interface Props {
  reducedMotion: boolean;
  onContinue: () => void;
}

export function ConstellationScene({ reducedMotion, onContinue }: Props) {
  const animate = !reducedMotion;
  const words = texts.constellation.text.split(" ");
  const textStart = animate ? 2.4 : 0.2;
  const wordStep = animate ? 0.28 : 0;
  const buttonDelay = animate ? textStart + words.length * wordStep + 0.8 : 0.6;

  return (
    <SceneTransition label={texts.constellation.label} className="scene-center constellation-scene">
      <div className="constellation-frame">
        <ConstellationArt animate={animate} />
      </div>
      <div className="stack">
        <p className="headline headline-small">
          {words.map((word, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: textStart + i * wordStep, duration: 1 }}
            >
              {word}{" "}
            </motion.span>
          ))}
        </p>
        <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={buttonDelay}>
          <button type="button" className="button" onClick={onContinue}>
            {texts.constellation.button}
            <ArrowRight size={16} strokeWidth={1.4} aria-hidden="true" />
          </button>
        </motion.div>
      </div>
    </SceneTransition>
  );
}
