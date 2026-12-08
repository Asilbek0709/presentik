"use client";

import { useEffect, useRef, type RefObject } from "react";
import { WARP_DURATION } from "@/data/scenes";

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  depth: number;
  phase: number;
  speed: number;
  amp: number;
  sprite: number;
  extra: boolean;
  fade: number;
}

interface Mote {
  x: number;
  y: number;
  r: number;
  vy: number;
  phase: number;
}

const SPARK_LIFE = 1.4;
const COLORS = ["245,243,255", "138,168,255", "185,164,255"];
const MARGIN = 40;
const rand = (min: number, max: number) => min + Math.random() * (max - min);

/** Свечение рисуется один раз и затем копируется — это намного дешевле shadowBlur. */
function createGlow(color: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, `rgba(${color},1)`);
  gradient.addColorStop(0.12, `rgba(${color},0.7)`);
  gradient.addColorStop(0.35, `rgba(${color},0.14)`);
  gradient.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  return canvas;
}

/** Едва заметная полоса «Млечного пути», пересекающая небо по диагонали. */
function createMilkyWay(width: number, height: number, glows: HTMLCanvasElement[]) {
  const canvas = document.createElement("canvas");
  canvas.width = width + MARGIN * 2;
  canvas.height = height + MARGIN * 2;
  const ctx = canvas.getContext("2d")!;
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  const length = Math.hypot(width, height);
  const spread = Math.min(width, height) * 0.22;

  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(-Math.atan2(height, width) * 0.8);

  for (let i = 0; i < 26; i++) {
    const size = rand(spread * 0.8, spread * 2);
    ctx.globalAlpha = rand(0.025, 0.06);
    ctx.drawImage(
      glows[i % 2 ? 1 : 2],
      rand(-length / 2, length / 2) - size,
      gauss() * spread * 0.6 - size,
      size * 2,
      size * 2,
    );
  }

  ctx.fillStyle = "#F5F3FF";
  const grains = Math.min(2200, Math.round((width * height) / 700));
  for (let i = 0; i < grains; i++) {
    ctx.globalAlpha = rand(0.05, 0.35);
    const size = rand(0.4, 1.1);
    ctx.fillRect(rand(-length / 2, length / 2), gauss() * spread, size, size);
  }
  return canvas;
}

interface Options {
  /** Идёт перелёт сквозь звёзды. */
  warping: boolean;
  /** Вступление пройдено — зажигаются дополнительные звёзды. */
  expanded: boolean;
  reducedMotion: boolean;
}

export function useStarField(canvasRef: RefObject<HTMLCanvasElement | null>, options: Options) {
  // Параметры читаются из ref, чтобы смена сцены не пересоздавала небо.
  const optionsRef = useRef(options);
  const redrawRef = useRef<() => void>(() => {});

  useEffect(() => {
    optionsRef.current = options;
    redrawRef.current();
  }, [options]);

  const { reducedMotion } = options;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const glows = COLORS.map(createGlow);
    const root = document.documentElement;
    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    let motes: Mote[] = [];
    let milkyWay: HTMLCanvasElement | null = null;
    let frame = 0;
    let last = 0;
    let warpTime = 0;
    let reveal = optionsRef.current.expanded ? 1 : 0;
    const pointer = { x: 0, y: 0 };
    const eased = { x: 0, y: 0 };
    const sparks: { x: number; y: number; age: number; turn: number }[] = [];

    const makeStar = (extra: boolean): Star => {
      const roll = Math.random();
      // 3 слоя глубины и редкие яркие звёзды
      const bright = roll > 0.975;
      const depth = bright ? 1 : roll > 0.82 ? 0.65 : roll > 0.55 ? 0.4 : 0.18;
      return {
        x: rand(-MARGIN, width + MARGIN),
        y: rand(-MARGIN, height + MARGIN),
        r: bright ? rand(1.5, 2.3) : rand(0.35, 0.6 + depth),
        alpha: bright ? 1 : rand(0.3, 0.55 + depth * 0.45),
        depth,
        phase: rand(0, Math.PI * 2),
        speed: rand(0.3, 1.9),
        amp: Math.random() < 0.4 ? rand(0.25, 0.65) : 0,
        sprite: Math.random() < 0.7 ? 0 : Math.random() < 0.5 ? 1 : 2,
        extra,
        fade: 1,
      };
    };

    const populate = () => {
      // Количество звёзд зависит от площади экрана: на телефоне их меньше
      const base = Math.round(Math.max(190, Math.min(520, (width * height) / 3200)));
      stars = Array.from({ length: Math.round(base * 1.35) }, (_, i) => makeStar(i >= base));
      motes = Array.from({ length: width < 600 ? 14 : 28 }, () => ({
        x: rand(0, width),
        y: rand(0, height),
        r: rand(2, 5),
        vy: rand(3, 11),
        phase: rand(0, Math.PI * 2),
      }));
      milkyWay = createMilkyWay(width, height, glows);
    };

    const draw = (time: number, dt: number) => {
      const { warping, expanded, reducedMotion: calm } = optionsRef.current;
      const t = time / 1000;

      reveal += ((expanded || warping ? 1 : 0) - reveal) * (calm ? 1 : Math.min(1, dt * 1.6));

      warpTime = warping && !calm ? Math.min(warpTime + dt, WARP_DURATION / 1000) : 0;
      // Скорость перелёта плавно нарастает и затухает
      const thrust = warpTime ? Math.sin((warpTime / (WARP_DURATION / 1000)) * Math.PI) : 0;

      if (!calm) {
        const ease = Math.min(1, dt * 2.5);
        eased.x += (pointer.x + Math.sin(t * 0.11) * 0.25 - eased.x) * ease;
        eased.y += (pointer.y + Math.cos(t * 0.09) * 0.25 - eased.y) * ease;
        root.style.setProperty("--px", eased.x.toFixed(3));
        root.style.setProperty("--py", eased.y.toFixed(3));
      }

      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = 0.85;
      if (milkyWay) ctx.drawImage(milkyWay, -MARGIN - eased.x * 6, -MARGIN - eased.y * 6);

      const cx = width / 2;
      const cy = height / 2;

      for (const star of stars) {
        if (star.extra && reveal < 0.01) continue;

        if (thrust > 0) {
          const k = thrust * dt * (0.4 + star.depth * 2.2);
          star.x += (star.x - cx) * k;
          star.y += (star.y - cy) * k;
          if (star.x < -MARGIN || star.x > width + MARGIN || star.y < -MARGIN || star.y > height + MARGIN) {
            // Улетевшая звезда рождается заново ближе к центру и мягко разгорается
            star.x = cx + rand(-width, width) * 0.3;
            star.y = cy + rand(-height, height) * 0.3;
            star.fade = 0;
          }
        }
        star.fade = Math.min(1, star.fade + dt * 1.8);

        const twinkle = calm ? 1 : 1 - star.amp * (0.5 + 0.5 * Math.sin(t * star.speed + star.phase));
        const alpha = star.alpha * twinkle * star.fade * (star.extra ? reveal : 1);
        const x = star.x - eased.x * star.depth * 22;
        const y = star.y - eased.y * star.depth * 22;

        ctx.globalAlpha = alpha;
        if (thrust > 0.08 && star.depth > 0.3) {
          const tail = thrust * star.depth * 0.09;
          ctx.strokeStyle = `rgb(${COLORS[star.sprite]})`;
          ctx.lineWidth = star.r;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - (star.x - cx) * tail, y - (star.y - cy) * tail);
          ctx.stroke();
        }

        if (star.r > 1) {
          const size = star.r * (star.depth === 1 ? 14 : 8);
          ctx.drawImage(glows[star.sprite], x - size / 2, y - size / 2, size, size);
        } else {
          ctx.fillStyle = `rgb(${COLORS[star.sprite]})`;
          ctx.beginPath();
          ctx.arc(x, y, star.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (const mote of motes) {
        if (!calm) {
          mote.y -= mote.vy * dt;
          if (mote.y < -10) {
            mote.y = height + 10;
            mote.x = rand(0, width);
          }
        }
        const x = mote.x + Math.sin(t * 0.3 + mote.phase) * 14 - eased.x * 30;
        ctx.globalAlpha = 0.12 + 0.11 * Math.sin(t * 0.7 + mote.phase);
        ctx.drawImage(glows[2], x - mote.r, mote.y - eased.y * 30 - mote.r, mote.r * 2, mote.r * 2);
      }

      // Искры там, где коснулись пустого неба
      for (let i = sparks.length - 1; i >= 0; i--) {
        const spark = sparks[i];
        spark.age += dt;
        const life = 1 - spark.age / SPARK_LIFE;
        if (life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        const grow = Math.sin(Math.min(1, spark.age / SPARK_LIFE) * Math.PI);
        const glow = 20 + grow * 26;
        ctx.globalAlpha = life;
        ctx.drawImage(glows[2], spark.x - glow / 2, spark.y - glow / 2, glow, glow);
        ctx.strokeStyle = "#F5F3FF";
        ctx.lineWidth = 1;
        ctx.beginPath();
        const ray = 4 + grow * 11;
        ctx.moveTo(spark.x - ray, spark.y);
        ctx.lineTo(spark.x + ray, spark.y);
        ctx.moveTo(spark.x, spark.y - ray);
        ctx.lineTo(spark.x, spark.y + ray);
        ctx.stroke();
        ctx.fillStyle = "#F5F3FF";
        const spread = 6 + (1 - life) * 34;
        for (let j = 0; j < 6; j++) {
          const angle = spark.turn + (j * Math.PI) / 3;
          ctx.fillRect(spark.x + Math.cos(angle) * spread, spark.y + Math.sin(angle) * spread, 1.6, 1.6);
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (time: number) => {
      const dt = last ? Math.min(0.05, (time - last) / 1000) : 0.016;
      last = time;
      draw(time, dt);
      frame = requestAnimationFrame(loop);
    };

    const resize = () => {
      const nextWidth = canvas.clientWidth;
      const nextHeight = canvas.clientHeight;
      // Мобильная адресная строка слегка меняет высоту — небо из-за этого не пересоздаём
      const rebuild = nextWidth !== width || Math.abs(nextHeight - height) > 140;
      if (!rebuild && nextHeight === height) return;
      width = nextWidth;
      height = nextHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (rebuild) populate();
      draw(last, 0);
    };

    const onPointer = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const onTap = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (target?.closest("button, .overlay")) return;
      if (sparks.length >= 24) sparks.shift();
      sparks.push({ x: event.clientX, y: event.clientY, age: 0, turn: rand(0, Math.PI) });
    };

    resize();
    window.addEventListener("resize", resize);

    if (reducedMotion) {
      // Спокойный режим: неподвижное небо, перерисовка только при смене сцены
      root.style.setProperty("--px", "0");
      root.style.setProperty("--py", "0");
      redrawRef.current = () => draw(0, 0);
      draw(0, 0);
    } else {
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("pointerdown", onTap, { passive: true });
      frame = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onTap);
      redrawRef.current = () => {};
    };
  }, [canvasRef, reducedMotion]);
}
