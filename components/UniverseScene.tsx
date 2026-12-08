"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useCallback, useRef, useState, type CSSProperties } from "react";
import { questions } from "@/data/questions";
import { decorLayout, letterLayout, letterSegments, mapLinks, starLayout, texts } from "@/data/scenes";
import { fadeUp } from "@/lib/animations";
import type { Point } from "@/types";
import { InteractiveStar } from "./InteractiveStar";
import { QuestionCard } from "./QuestionCard";
import { SceneTransition } from "./SceneTransition";

type Layout = "wide" | "tall";

const point = (layout: Layout, key: string): Point =>
  (key[0] === "s" ? starLayout : decorLayout)[layout][Number(key.slice(1))];

function StarMap({ layout, formed }: { layout: Layout; formed: boolean }) {
  return (
    <svg className={`map map-${layout}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <g className="map-links" data-hidden={formed}>
        {mapLinks.map(([from, to], i) => {
          const a = point(layout, from);
          const b = point(layout, to);
          return (
            <motion.line
              key={from + to}
              className="map-line"
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 + i * 0.25, duration: 1.6 }}
            />
          );
        })}
      </g>
      {formed &&
        letterSegments[layout].map((d, i) => (
          <motion.path
            key={d}
            d={d}
            className="map-line map-line-lit"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.6 + i * 0.4, duration: 0.8 }}
          />
        ))}
    </svg>
  );
}

interface Props {
  visited: number[];
  onVisit: (id: number) => void;
  onContinue: () => void;
}

export function UniverseScene({ visited, onVisit, onContinue }: Props) {
  const [activeId, setActiveId] = useState<number | null>(null);
  const starRefs = useRef(new Map<number, HTMLButtonElement>());
  const active = questions.find((q) => q.id === activeId);
  const complete = visited.length === questions.length;
  // Буква складывается один раз — когда закрыта карточка последней звезды
  const [formed, setFormed] = useState(false);

  const close = useCallback(() => {
    if (activeId === null) return;
    const star = starRefs.current.get(activeId);
    setActiveId(null);
    if (complete) setFormed(true);
    // Фокус возвращается на звезду после того, как карта снова станет доступной
    requestAnimationFrame(() => star?.focus({ preventScroll: true }));
  }, [activeId, complete]);

  return (
    <SceneTransition label={texts.universe.label} className="universe">
      <div className="universe-content" inert={activeId !== null}>
        <header className="universe-header">
          <motion.h2 className="hint" variants={fadeUp} initial="hidden" animate="visible" custom={0.5}>
            {texts.universe.hint}
          </motion.h2>
        </header>

        <div className="star-layer" data-formed={formed}>
          <StarMap layout="wide" formed={formed} />
          <StarMap layout="tall" formed={formed} />
          {decorLayout.wide.map((wide, i) => (
            <span
              key={i}
              className="decor-star"
              aria-hidden="true"
              style={
                {
                  "--x": `${wide.x}%`,
                  "--y": `${wide.y}%`,
                  "--xt": `${decorLayout.tall[i].x}%`,
                  "--yt": `${decorLayout.tall[i].y}%`,
                } as CSSProperties
              }
            />
          ))}
          {questions.map((question, i) => (
            <InteractiveStar
              key={question.id}
              ref={(node) => {
                if (node) starRefs.current.set(question.id, node);
                else starRefs.current.delete(question.id);
              }}
              question={question}
              wide={(formed ? letterLayout : starLayout).wide[i]}
              tall={(formed ? letterLayout : starLayout).tall[i]}
              visited={visited.includes(question.id)}
              active={activeId === question.id}
              onOpen={() => {
                setActiveId(question.id);
                onVisit(question.id);
              }}
            />
          ))}
        </div>

        <footer className="universe-footer">
          <p className="progress" role="status">
            {complete ? texts.universe.complete : texts.universe.progress(visited.length, questions.length)}
          </p>
          <div className="dots" aria-hidden="true">
            {questions.map((q) => (
              <span key={q.id} data-on={visited.includes(q.id)} />
            ))}
          </div>
          <div className="footer-action">
            {formed && (
              <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={3.8}>
                <button type="button" className="button" onClick={onContinue}>
                  {texts.universe.next}
                  <ArrowRight size={16} strokeWidth={1.4} aria-hidden="true" />
                </button>
              </motion.div>
            )}
          </div>
        </footer>
      </div>

      <AnimatePresence>
        {active && <QuestionCard key={active.id} question={active} onClose={close} />}
      </AnimatePresence>
    </SceneTransition>
  );
}
