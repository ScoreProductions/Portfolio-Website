"use client";

import { useEffect, useRef } from "react";

/** Short silent clip that only loads and plays while it is on screen. The photo underneath stays visible until it runs. */
export default function LoopVideo({ src, active = true, onState, className = "" }: { src: string; active?: boolean; onState?: (playing: boolean) => void; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (!active || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.pause();
      return;
    }
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.3 });
    io.observe(v);
    return () => io.disconnect();
  }, [active]);

  return (
    <video ref={ref} src={src} muted loop playsInline preload="none" aria-hidden onPlaying={() => onState?.(true)} onPause={() => onState?.(false)} className={`absolute inset-0 h-full w-full object-cover ${className}`} />
  );
}
