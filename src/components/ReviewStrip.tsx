"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { site, slugify } from "@/lib/site";
import { ReviewName, Stars } from "./Reviews";
import { lockScroll } from "./SmoothScroll";

const { items, link } = site.reviews;
/** Pixels per second the strip drifts by itself, and how long it waits after someone touched it. */
const SPEED = 28;
const REST = 4000;

function Arrow({ d, onClick, label, className = "" }: { d: number; onClick: () => void; label: string; className?: string }) {
  return (
    <button onClick={onClick} aria-label={label} className={`flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white transition-colors duration-300 hover:border-accent hover:bg-accent hover:text-white ${className}`}>
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5">
        <path d={d < 0 ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

/** Reviews drifting by; swipe, scroll or use the arrows to go through them yourself, tap one to read it in full. */
export default function ReviewStrip() {
  const track = useRef<HTMLDivElement>(null);
  const real = useRef<HTMLUListElement>(null);
  const restUntil = useRef(0);
  const hover = useRef(false);
  const [open, setOpen] = useState<number | null>(null);
  const isOpen = open !== null;

  // The list is there three times; the strip starts at the middle one, so you can swipe both ways, and quietly jumps back a full list when it is at rest.
  useEffect(() => {
    const el = track.current;
    const list = real.current;
    if (!el || !list) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) return;
    let pos = (el.scrollLeft = list.offsetWidth);
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(now - last, 50);
      last = now;
      // Someone is swiping (or the swipe is still rolling out): follow, don't steer.
      if (Math.abs(el.scrollLeft - pos) > 2) {
        pos = el.scrollLeft;
        restUntil.current = Math.max(restUntil.current, now + REST);
      }
      if (isOpen || hover.current || now < restUntil.current) return;
      const w = list.offsetWidth;
      pos += (SPEED * dt) / 1000;
      if (pos >= 2 * w) pos -= w;
      else if (pos < w) pos += w;
      el.scrollLeft = pos;
    });
    return () => cancelAnimationFrame(frame);
  }, [isOpen]);

  const rest = () => {
    restUntil.current = performance.now() + REST;
  };
  const step = (d: number) => {
    rest();
    const card = real.current?.children[0] as HTMLElement | undefined;
    track.current?.scrollBy({ left: d * ((card?.offsetWidth ?? 320) + 16), behavior: "smooth" });
  };

  return (
    <>
      <div
        ref={track}
        onPointerEnter={(e) => e.pointerType === "mouse" && (hover.current = true)}
        onPointerLeave={() => (hover.current = false)}
        onPointerDown={rest}
        onTouchMove={rest}
        onFocus={rest}
        className="no-scrollbar mt-8 flex overflow-x-auto overscroll-x-contain pb-8 pt-2 md:mt-12"
      >
        {[-1, 0, 1].map((copy) => (
          <ul key={copy} ref={copy === 0 ? real : undefined} aria-hidden={copy !== 0 || undefined} className={`flex shrink-0 gap-4 pr-4 md:gap-6 md:pr-6 ${copy ? "motion-reduce:hidden" : ""}`}>
            {items.map((x, i) => (
              <li key={x.naam}>
                <button
                  onClick={() => setOpen(i)}
                  tabIndex={copy ? -1 : undefined}
                  aria-haspopup="dialog"
                  data-cursor="Lees"
                  className="flex h-full w-[min(82vw,400px)] flex-col items-start rounded-3xl border border-line bg-white p-6 text-left shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-colors duration-500 hover:border-accent md:p-7"
                >
                  <Stars />
                  <span className="mt-4 line-clamp-6 leading-relaxed">{x.tekst.replace(/\n+/g, " ")}</span>
                  <span className="mt-auto pt-5 text-sm">
                    <ReviewName review={x} />
                    <span className="mt-1 block font-semibold text-accent">Lees de review →</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ))}
      </div>
      <div className="mx-auto flex max-w-[1500px] items-center gap-3 px-5 md:px-10">
        <Arrow d={-1} onClick={() => step(-1)} label="Vorige reviews" />
        <Arrow d={1} onClick={() => step(1)} label="Volgende reviews" />
      </div>
      <ReviewDialog open={open} setOpen={setOpen} />
    </>
  );
}

function ReviewDialog({ open, setOpen }: { open: number | null; setOpen: (i: number | null) => void }) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const isOpen = open !== null;
  const go = (d: number) => open !== null && setOpen((open + d + items.length) % items.length);

  useEffect(() => {
    if (!isOpen) return;
    lockScroll(true);
    return () => lockScroll(false);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  if (typeof document === "undefined") return null;
  const x = open === null ? null : items[open];

  return createPortal(
    <AnimatePresence>
      {x && (
        <motion.div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/70 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label={`Review van ${x.naam}`}
          onClick={() => setOpen(null)}
        >
          <div
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => (start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
            onTouchEnd={(e) => {
              const s = start.current;
              start.current = null;
              if (!s) return;
              const dx = e.changedTouches[0].clientX - s.x;
              if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - s.y)) go(dx < 0 ? 1 : -1);
            }}
            className="relative max-h-[85svh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-3xl bg-white p-6 md:p-10"
          >
            <button autoFocus onClick={() => setOpen(null)} aria-label="Sluiten" className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-line text-xl transition-colors hover:border-accent hover:bg-accent hover:text-white">
              ×
            </button>
            <motion.div key={x.naam} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
              <Stars className="h-6 w-6" />
              <blockquote className="mt-6 space-y-3 text-lg leading-relaxed">
                {x.tekst.split(/\n+/).map((t) => (
                  <p key={t}>{t}</p>
                ))}
              </blockquote>
              <p className="mt-6">
                <ReviewName review={x} />
              </p>
              <p className="mt-3 flex flex-wrap gap-x-6 gap-y-2 font-semibold text-accent">
                {x.project && (
                  <Link href={`/projecten/${slugify(x.project)}`} className="underline-offset-4 hover:underline">
                    Bekijk het project →
                  </Link>
                )}
                <a href={link} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                  Lees op Google ↗
                </a>
              </p>
            </motion.div>
            <div className="mt-7 flex items-center justify-between border-t border-line pt-5">
              <Arrow d={-1} onClick={() => go(-1)} label="Vorige review" />
              <span className="text-sm text-muted">{open! + 1} van {items.length}</span>
              <Arrow d={1} onClick={() => go(1)} label="Volgende review" />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
