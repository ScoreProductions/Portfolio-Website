"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Slide = { photo: string; plek: string; tekst: string };

/** Filmstrip that slides on by itself; stops as soon as the visitor takes over (arrows, swipe or pause). */
export default function Slideshow({ label, slides, sizes }: { label: string; slides: Slide[]; sizes: { w: number; h: number }[] }) {
  const strip = useRef<HTMLUListElement>(null);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);

  const go = (d: number) => {
    const el = strip.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const photos = [...el.children] as HTMLElement[];
    // Measured from the first photo, so the side padding on phones does not count as a step.
    const stops = photos.map((c) => Math.min(c.offsetLeft - photos[0].offsetLeft, max));
    const x = el.scrollLeft;
    // Past the last photo it starts over, before the first it jumps to the end.
    const to = d > 0 ? (stops.find((s) => s > x + 8) ?? 0) : ([...stops].reverse().find((s) => s < x - 8) ?? max);
    el.scrollTo({ left: to, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !visible || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => go(1), 3500);
    return () => clearInterval(t);
  }, [playing, visible]);

  const round = "flex h-11 w-11 items-center justify-center rounded-full border border-line transition-colors duration-300 hover:border-accent hover:bg-accent hover:text-white";

  return (
    <section className="mt-24 md:mt-32" aria-label={label}>
      <div className="flex items-center justify-between gap-6">
        <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">{label}</h2>
        <div className="flex gap-2">
          <button onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pauzeer slideshow" : "Speel slideshow af"} className={round}>
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
              <path d={playing ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5v14l11-7z"} />
            </svg>
          </button>
          {[-1, 1].map((d) => (
            <button
              key={d}
              onClick={() => {
                setPlaying(false);
                go(d);
              }}
              aria-label={d < 0 ? "Vorige foto" : "Volgende foto"}
              className={round}
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d={d < 0 ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ))}
        </div>
      </div>
      <ul
        ref={strip}
        onPointerDown={() => setPlaying(false)}
        onWheel={(e) => Math.abs(e.deltaX) > Math.abs(e.deltaY) && setPlaying(false)}
        className="-mx-5 mt-6 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:scroll-px-0 md:gap-5 md:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((s, i) => (
          <li key={s.photo} className="shrink-0 snap-start" style={{ width: `calc(clamp(320px, min(60svh, 105vw), 540px) * ${sizes[i].w / sizes[i].h})` }}>
            <div className="relative h-[clamp(320px,min(60svh,105vw),540px)] overflow-hidden rounded-2xl bg-line md:rounded-3xl">
              <Image src={s.photo} alt={`${s.plek}: ${s.tekst}`} fill sizes="410px" className="object-cover" />
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.15em] text-accent">{s.plek}</p>
            <p className="mt-1 text-lg leading-snug">{s.tekst}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
