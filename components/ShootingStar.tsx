"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { texts } from "@/data/scenes";
import { fadeUp } from "@/lib/animations";
import { SceneTransition } from "./SceneTransition";

const DELAY = 0.9;
const FLIGHT = 6;
const AFTERGLOW = 1.8;

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

interface Props {
  reducedMotion: boolean;
  onContinue: () => void;
}

export function ShootingStar({ reducedMotion, onContinue }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const catchRef = useRef<HTMLButtonElement>(null);
  const burstRef = useRef<() => void>(() => {});
  const [arrived, setArrived] = useState(false);
  const [wished, setWished] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let elapsed = 0;
    let announced = false;
    const sparks: Spark[] = [];
    const target = catchRef.current;
    let current = { x: 0, y: 0 };
    let flash: { x: number; y: number; at: number } | null = null;

    // Желание загадывается один раз: вспышка там, где поймали звезду
    burstRef.current = () => {
      if (flash) return;
      flash = { ...current, at: elapsed };
      if (target) target.hidden = true;
      setWished(true);
      if (reducedMotion) return;
      for (let i = 0; i < 46; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 20 + Math.random() * 90;
        sparks.push({ ...current, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1 });
      }
    };

    // Пологая дуга сверху справа вниз налево, над будущим текстом
    const position = (p: number) => ({
      x: width * (1.02 - 0.86 * p),
      y: height * (0.04 + 0.16 * p + 0.08 * p * p),
    });

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, width, height);
      const raw = reducedMotion ? 1 : Math.min(1, Math.max(0, (elapsed - DELAY) / FLIGHT));
      if (raw === 0) return;
      const p = raw * 0.4 + raw * raw * (3 - 2 * raw) * 0.6;
      const fade = reducedMotion ? 0.7 : 1 - Math.min(1, Math.max(0, elapsed - DELAY - FLIGHT) / AFTERGLOW);
      const head = position(p);
      current = head;
      if (target) {
        // Невидимая кнопка летит вместе со звездой: её удобно поймать пальцем и клавиатурой
        target.hidden = flash !== null || (!reducedMotion && (raw >= 1 || head.x > width - 30));
        target.style.transform = `translate(${head.x - 48}px, ${head.y - 48}px)`;
      }
      const tailStart = Math.max(0, p - 0.38);

      ctx.lineCap = "round";
      const segments = 36;
      for (let i = 0; i < segments; i++) {
        const k = (i + 1) / segments;
        const a = position(tailStart + (p - tailStart) * (i / segments));
        const b = position(tailStart + (p - tailStart) * k);
        ctx.strokeStyle = `rgba(185,196,255,${k * k * 0.8 * fade})`;
        ctx.lineWidth = 0.3 + k * 2.4;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      const glow = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 34);
      glow.addColorStop(0, `rgba(255,255,255,${fade})`);
      glow.addColorStop(0.15, `rgba(190,200,255,${0.55 * fade})`);
      glow.addColorStop(1, "rgba(138,168,255,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(head.x, head.y, 34, 0, Math.PI * 2);
      ctx.fill();

      if (flash && !reducedMotion) {
        const age = (elapsed - flash.at) / 1.4;
        if (age < 1) {
          ctx.strokeStyle = `rgba(222,208,255,${(1 - age) * 0.8})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(flash.x, flash.y, 12 + age * 110, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      if (!reducedMotion && raw < 1 && dt > 0 && Math.random() < 0.65) {
        sparks.push({
          x: head.x,
          y: head.y,
          vx: (Math.random() - 0.3) * 30,
          vy: (Math.random() - 0.4) * 30,
          life: 1,
        });
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const spark = sparks[i];
        spark.life -= dt * 0.7;
        if (spark.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;
        ctx.fillStyle = `rgba(245,243,255,${spark.life * 0.7})`;
        ctx.beginPath();
        ctx.arc(spark.x, spark.y, 1.1 * spark.life + 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (time: number) => {
      const dt = last ? Math.min(0.05, (time - last) / 1000) : 0;
      last = time;
      elapsed += dt;
      draw(dt);
      if (!announced && elapsed >= DELAY + FLIGHT) {
        announced = true;
        setArrived(true);
      }
      if (elapsed < DELAY + FLIGHT + AFTERGLOW || sparks.length) frame = requestAnimationFrame(loop);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(0);
    };

    resize();
    window.addEventListener("resize", resize);
    frame = requestAnimationFrame(reducedMotion ? () => setArrived(true) : loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [reducedMotion]);

  return (
    <SceneTransition label={texts.shooting.label} className="scene-center">
      <canvas ref={canvasRef} className="shooting-canvas" aria-hidden="true" />
      <button
        ref={catchRef}
        type="button"
        className="catch"
        aria-label={texts.shooting.catchLabel}
        hidden
        onPointerDown={() => burstRef.current()}
        onClick={() => burstRef.current()}
      />
      <p className="wish-note" role="status" data-wished={wished}>
        {wished ? texts.shooting.wished : arrived && !reducedMotion ? "" : texts.shooting.catchHint}
      </p>
      <div className="stack shooting-text" aria-live="polite">
        {arrived && (
          <>
            <motion.p className="headline headline-small" variants={fadeUp} initial="hidden" animate="visible">
              {texts.shooting.text}
            </motion.p>
            <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={1.4}>
              <button type="button" className="button" onClick={onContinue}>
                {texts.shooting.button}
                <ArrowRight size={16} strokeWidth={1.4} aria-hidden="true" />
              </button>
            </motion.div>
          </>
        )}
      </div>
    </SceneTransition>
  );
}
