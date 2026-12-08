"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { texts } from "@/data/scenes";
import { createAmbient, type Ambient } from "@/lib/ambient";

/** По умолчанию тишина: музыка начинается только по нажатию. */
export function MusicToggle() {
  const ambient = useRef<Ambient | null>(null);
  const [playing, setPlaying] = useState(false);

  // Во вкладке, которую свернули, музыка не играет
  useEffect(() => {
    if (!playing) return;
    const onVisibility = () => {
      if (document.hidden) ambient.current?.pause();
      else ambient.current?.play();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [playing]);

  useEffect(
    () => () => {
      ambient.current?.dispose();
      ambient.current = null;
    },
    [],
  );

  const toggle = () => {
    if (playing) {
      ambient.current?.pause();
    } else {
      ambient.current ??= createAmbient();
      ambient.current.play();
    }
    setPlaying(!playing);
  };

  const Icon = playing ? Volume2 : VolumeX;
  const label = playing ? texts.music.off : texts.music.on;

  return (
    <button type="button" className="music-toggle" aria-pressed={playing} aria-label={texts.music.on} title={label} onClick={toggle}>
      <Icon size={18} strokeWidth={1.4} aria-hidden="true" />
    </button>
  );
}
