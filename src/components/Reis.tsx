"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { punt, type Halte } from "@/lib/kaart";
import { clipOf } from "@/lib/site";
import LoopVideo from "./LoopVideo";
import Vlag, { landNaam } from "./Vlag";

type Slide = { photo: string; plek: string; tekst: string; halte: number };

const ZOOM = 2.1;
const ease = "duration-[1400ms] ease-[cubic-bezier(.45,0,.2,1)]";
const dagVan = (s: Slide) => s.plek.split(" · ")[0];

/** Trip viewer: the map travels along with the photos. Tap a stop, a day or the arrows, or let it play by itself. */
export default function Reis({ label, slides, haltes, land }: { label: string; slides: Slide[]; haltes: Halte[]; land: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const start = useRef<number | null>(null);
  const [i, setI] = useState(0);
  const [overzicht, setOverzicht] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  // Clips play by themselves; a tap pauses or resumes.
  const [clipAan, setClipAan] = useState(true);
  const [clipLoopt, setClipLoopt] = useState(false);
  const slide = slides[i];
  const clip = clipOf(slide.photo);
  const punten = haltes.map(punt);
  const cam = overzicht ? { x: 500, y: 500, s: 1 } : { ...punten[slide.halte], s: ZOOM };
  const landen = [...new Set(haltes.map((h) => h.land))];
  const dagen = [...new Set(slides.map(dagVan))];

  const show = (n: number) => {
    setPlaying(false);
    setOverzicht(false);
    setClipAan(true);
    setI((n + slides.length) % slides.length);
  };

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !visible || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => {
      // First the whole route, then stop by stop; after the last photo the whole route again.
      if (overzicht) setOverzicht(false);
      else if (i === slides.length - 1) {
        setOverzicht(true);
        setI(0);
      } else setI(i + 1);
    }, overzicht ? 3000 : clip ? 7500 : 4500);
    return () => clearTimeout(t);
  }, [playing, visible, overzicht, i, clip, slides.length]);

  // A city that is visited twice gets one dot.
  const eerste = haltes.map((h, k) => haltes.findIndex((x) => x.naam === h.naam) === k);
  const actief = haltes[slide.halte].naam;
  const round = "flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white transition-colors duration-300 hover:border-accent hover:bg-accent hover:text-white";

  return (
    <section ref={root} className="mt-24 md:mt-32" aria-label={label}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div className="flex items-center gap-4">
          <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">{label}</h2>
          <span className="flex gap-1.5">
            {landen.map((l) => (
              <span key={l} title={landNaam[l]} className="flex">
                <Vlag land={l} className="h-3.5 w-[21px]" />
              </span>
            ))}
          </span>
        </div>
        <div className="flex gap-1 md:gap-2">
          {dagen.map((d) => {
            const on = !overzicht && dagVan(slide) === d;
            return (
              <button key={d} onClick={() => show(slides.findIndex((s) => dagVan(s) === d))} aria-pressed={on} className={`whitespace-nowrap rounded-full border px-2 py-2 text-xs font-medium md:px-3.5 md:text-sm transition-colors duration-300 ${on ? "border-accent bg-accent text-white" : "border-line hover:border-fg"}`}>
                {d}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-[4fr_3fr] md:gap-5">
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-[#eef1f3]">
          <svg viewBox="0 0 1000 1000" aria-hidden className="absolute inset-0 h-full w-full">
            {/* The camera moves this group, so line widths stay the same while zooming. */}
            <g className={`transition-transform ${ease}`} style={{ transformOrigin: "0 0", transform: `translate(${500 - cam.s * cam.x}px, ${500 - cam.s * cam.y}px) scale(${cam.s})` }}>
            {land}
            {haltes.slice(1).map((h, k) => {
              const a = punten[k];
              const b = punten[k + 1];
              // Flights bend a little sideways, everything over land is straight.
              const f = h.vlucht ? 0.16 : 0;
              const d = `M${a.x} ${a.y}Q${(a.x + b.x) / 2 + (b.y - a.y) * f} ${(a.y + b.y) / 2 - (b.x - a.x) * f} ${b.x} ${b.y}`;
              const gehad = overzicht || k < slide.halte;
              return <path key={k} d={d} fill="none" vectorEffect="non-scaling-stroke" strokeWidth={gehad ? 3 : 2} strokeLinecap="round" strokeDasharray={h.vlucht ? "2 8" : undefined} className={`transition-[stroke] duration-700 ${gehad ? "stroke-accent" : "stroke-fg/25"}`} />;
            })}
            </g>
          </svg>
          {haltes.map((h, k) => {
            if (!eerste[k]) return null;
            const on = !overzicht && h.naam === actief;
            const n = slides.findIndex((s) => haltes[s.halte].naam === h.naam);
            const side = h.label ?? "rechts";
            return (
              <div key={h.naam} className={`absolute h-0 w-0 transition-[left,top] ${ease} ${on ? "z-10" : ""}`} style={{ left: `${50 + (cam.s * (punten[k].x - cam.x)) / 10}%`, top: `${50 + (cam.s * (punten[k].y - cam.y)) / 10}%` }}>
                {on ? (
                  <span className="absolute left-0 top-0 block h-20 w-20 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border-4 border-accent bg-white shadow-xl md:h-28 md:w-28">
                    <Image key={slide.photo} src={slide.photo} alt="" fill sizes="112px" className="object-cover" />
                  </span>
                ) : (
                  <button onClick={() => n >= 0 && show(n)} disabled={n < 0} aria-label={n < 0 ? h.naam : `Bekijk ${h.naam}`} className="group absolute left-0 top-0 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center">
                    <span className="h-3 w-3 rounded-full border-2 border-white bg-accent shadow transition-transform duration-300 group-enabled:group-hover:scale-150" />
                  </button>
                )}
                <span
                  className={`pointer-events-none absolute whitespace-nowrap text-xs font-semibold [text-shadow:0_0_3px_#fff,0_0_3px_#fff,0_0_6px_#fff] md:text-sm ${
                    on ? "left-0 top-12 -translate-x-1/2 md:top-16" : side === "links" ? "right-2.5 top-0 -translate-y-1/2" : side === "boven" ? "bottom-2 left-0 -translate-x-1/2" : side === "onder" ? "left-0 top-2 -translate-x-1/2" : "left-2.5 top-0 -translate-y-1/2"
                  }`}
                >
                  {/* Eindhoven sits at the edge of the small map: no room for a flag there. */}
                  <Vlag land={h.land} className={`mr-1.5 h-2.5 w-[15px] md:h-3 md:w-[18px] ${overzicht && h.naam === "Eindhoven" ? "max-md:hidden" : ""}`} />
                  {h.naam}
                </span>
              </div>
            );
          })}
          <button
            onClick={() => {
              setPlaying(false);
              setOverzicht(!overzicht);
            }}
            className="absolute bottom-3 left-3 z-20 rounded-full bg-white px-4 py-2 text-sm font-semibold shadow-lg transition-colors duration-300 hover:bg-accent hover:text-white md:bottom-5 md:left-5"
          >
            {overzicht ? "Volg de reis" : "Hele route"}
          </button>
        </div>

        <div className="flex flex-col">
          <div
            className="relative aspect-[4/5] touch-pan-y overflow-hidden rounded-3xl bg-line md:aspect-auto md:flex-1"
            onPointerDown={(e) => (start.current = e.clientX)}
            onPointerUp={(e) => {
              if (start.current !== null && Math.abs(e.clientX - start.current) > 40) show(i + (e.clientX < start.current ? 1 : -1));
              start.current = null;
            }}
          >
            {/* Order of layers: photos, then the clip, then its play button. */}
            {slides.map((s, k) => {
              // Only the photo itself and its neighbours are loaded.
              const near = Math.min(Math.abs(k - i), slides.length - Math.abs(k - i)) <= 1;
              return near ? <Image key={s.photo} src={s.photo} alt={k === i ? `${s.plek}: ${s.tekst}` : ""} aria-hidden={k !== i} fill draggable={false} sizes="(min-width: 768px) 500px, 100vw" className={`object-cover transition-opacity duration-700 ${k === i ? "opacity-100" : "opacity-0"}`} /> : null;
            })}
            {clip && (
              <>
                <LoopVideo key={clip} src={clip} active={clipAan && visible} onState={setClipLoopt} className={`transition-opacity duration-500 ${clipLoopt || !clipAan ? "opacity-100" : "opacity-0"}`} />
                <button
                  onClick={() => {
                    setPlaying(false);
                    setClipAan(!clipLoopt);
                  }}
                  aria-label={clipLoopt ? "Pauzeer de video" : "Speel de video af"}
                  className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md transition-colors duration-300 hover:bg-accent md:bottom-4 md:right-4"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                    <path d={clipLoopt ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5v14l11-7z"} />
                  </svg>
                </button>
              </>
            )}
          </div>
          <div className="mt-4 flex items-start justify-between gap-4">
            <p className="min-h-[4.5rem]" aria-live={playing ? "off" : "polite"}>
              <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-accent">
                <Vlag land={haltes[slide.halte].land} />
                {slide.plek}
              </span>
              <span className="mt-1 block text-lg leading-snug">{slide.tekst}</span>
            </p>
            <div className="flex shrink-0 gap-2">
              <button onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pauzeer de reis" : "Speel de reis af"} className={round}>
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                  <path d={playing ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5v14l11-7z"} />
                </svg>
              </button>
              {[-1, 1].map((d) => (
                <button key={d} onClick={() => show(i + d)} aria-label={d < 0 ? "Vorige foto" : "Volgende foto"} className={round}>
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d={d < 0 ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
