"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { clipOf } from "@/lib/site";
import LoopVideo from "./LoopVideo";

type Block = { big: number; stack: number[] } | { row: number[] };

/** Divides photos into full-width blocks with straight edges and hardly any cropping: three upright photos become one large with two stacked beside it, wide photos get their own row. */
function toBlocks(ratios: number[]): Block[] {
  const all = ratios.map((_, i) => i);
  const wide = all.filter((i) => ratios[i] >= 1);
  const tall = all.filter((i) => ratios[i] < 1);
  const out: { at: number; block: Block }[] = [];
  while (tall.length >= 3) {
    const three = tall.splice(0, 3);
    const big = three.reduce((a, b) => (ratios[b] < ratios[a] ? b : a));
    out.push({ at: three[0], block: { big, stack: three.filter((i) => i !== big) } });
  }
  if (tall.length === 1 && wide.length) tall.push(wide.shift()!);
  if (tall.length) out.push({ at: Math.min(...tall), block: { row: tall.sort((a, b) => a - b) } });
  for (const i of wide) out.push({ at: i, block: { row: [i] } });
  return out.sort((a, b) => a.at - b.at).map((x) => x.block);
}

/** Thumbnail grid that opens photos in an in-page lightbox (arrows, swipe, Esc). */
export default function PhotoGallery({
  photos,
  alt,
  sizes,
  wide = false,
  blocks = false,
  renderGrid,
}: {
  photos: string[];
  /** Real pixel size per photo, so every photo keeps the orientation and crop it was delivered in. */
  sizes?: { w: number; h: number }[];
  alt: string;
  wide?: boolean;
  /** Straight blocks (see `toBlocks`) instead of masonry columns; needs `sizes`. */
  blocks?: boolean;
  /** Custom thumbnail layout; receives a callback that opens the lightbox at a photo index. */
  renderGrid?: (open: (i: number) => void) => ReactNode;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const [start, setStart] = useState<number | null>(null);
  const go = (d: number) => setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length));

  useEffect(() => {
    if (open === null) return;
    // Capture phase + stopImmediatePropagation so Esc/arrows don't also reach the video modal.
    const key = (e: KeyboardEvent) => {
      if (!["Escape", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.stopImmediatePropagation();
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  });

  const ratios = blocks ? sizes?.map((s) => s.w / s.h) : undefined;
  const tile = (i: number, className: string, style: CSSProperties) => (
    <button key={photos[i]} onClick={() => setOpen(i)} aria-label={`Foto ${i + 1} groot bekijken`} className={`group relative block min-w-0 overflow-hidden rounded-xl bg-line ${className}`} style={style} data-cursor="Bekijk">
      <Image src={photos[i]} alt={alt} fill sizes="(min-width: 768px) 45vw, 90vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
      {clipOf(photos[i]) && <LoopVideo src={clipOf(photos[i])!} />}
    </button>
  );

  return (
    <>
      {renderGrid ? renderGrid(setOpen) : ratios ? (
      <div className="space-y-3 md:space-y-4">
        {toBlocks(ratios).map((b, k) =>
          "row" in b ? (
            <div key={k} className="flex gap-3 md:gap-4">
              {b.row.map((i) => tile(i, "basis-0", { flexGrow: ratios[i], aspectRatio: ratios[i] }))}
            </div>
          ) : (
            <div key={k} className="flex gap-3 md:gap-4">
              {tile(b.big, "basis-0", { flexGrow: ratios[b.big] * b.stack.reduce((n, i) => n + 1 / ratios[i], 0), aspectRatio: ratios[b.big] })}
              <div className="flex min-w-0 grow basis-0 flex-col gap-3 md:gap-4">{b.stack.map((i) => tile(i, "min-h-0 w-full basis-0", { flexGrow: 1 / ratios[i] }))}</div>
            </div>
          )
        )}
      </div>
      ) : (
      // Masonry columns: each photo keeps its own aspect ratio (portrait stays portrait, landscape stays landscape).
      <div className={`mt-4 gap-3 ${wide ? "columns-2 md:columns-3 md:gap-4" : "columns-2"}`}>
        {photos.map((src, i) => (
          <button
            key={src}
            onClick={() => setOpen(i)}
            aria-label={`Foto ${i + 1} groot bekijken`}
            className="group relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-xl bg-line md:mb-4"
            style={{ aspectRatio: sizes?.[i] ? `${sizes[i].w} / ${sizes[i].h}` : "4 / 3" }}
            data-cursor="Bekijk"
          >
            <Image src={src} alt={alt} fill sizes={wide ? "(min-width: 768px) 33vw, 50vw" : "(min-width: 768px) 25vw, 50vw"} className="object-cover transition-transform duration-700 group-hover:scale-105" />
            {clipOf(src) && <LoopVideo src={clipOf(src)!} />}
          </button>
        ))}
      </div>
      )}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open !== null && (
              <motion.div
                className="fixed inset-0 z-[95] flex items-center justify-center bg-black/90 p-4 md:p-10"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                role="dialog"
                aria-modal="true"
                aria-label={alt}
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(null);
                }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setStart(e.clientX);
                }}
                onPointerUp={(e) => {
                  e.stopPropagation();
                  if (start !== null && Math.abs(e.clientX - start) > 50) go(e.clientX < start ? 1 : -1);
                  setStart(null);
                }}
              >
                <motion.div
                  key={open}
                  className="relative h-full w-full"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  {clipOf(photos[open]) ? (
                    <video src={clipOf(photos[open])} poster={photos[open]} controls autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-contain" />
                  ) : (
                    <Image src={photos[open]} alt={alt} fill sizes="100vw" className="object-contain" />
                  )}
                </motion.div>
                {photos.length > 1 &&
                  [-1, 1].map((d) => (
                    <button
                      key={d}
                      onClick={(e) => {
                        e.stopPropagation();
                        go(d);
                      }}
                      aria-label={d < 0 ? "Vorige foto" : "Volgende foto"}
                      className={`absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-fg shadow-lg transition-colors hover:bg-accent hover:text-white ${d < 0 ? "left-3 md:left-6" : "right-3 md:right-6"}`}
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d={d < 0 ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  ))}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpen(null);
                  }}
                  aria-label="Sluiten"
                  className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl text-fg shadow-lg transition-transform duration-300 hover:rotate-90 md:right-6 md:top-6"
                >
                  ×
                </button>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
