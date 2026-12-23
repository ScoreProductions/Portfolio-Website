"use client";

import Image from "next/image";
import { useState } from "react";
import { FILTER_EVENT, site } from "@/lib/site";
import { Reveal } from "./Reveal";
import SectionHeader from "./SectionHeader";

type Item = {
  title: string;
  sub: string;
  /** Portfolio filter this panel opens. */
  soort: string;
  /** Photo on the closed panel. */
  image: string;
  position: string;
  /** Film still with black bars: zoomed in so they fall outside the closed panel. */
  letterbox?: boolean;
  /** Photos shown in full, side by side, when the panel is open; ratio = width / height. */
  open: { src: string; ratio: number }[];
};

const s = site.services;
const items = s.items as Item[];

/** What Max makes, in five panels: the active one unfolds until its photos are fully visible; a click shows that kind of work. */
export default function Services() {
  const [active, setActive] = useState(0);

  return (
    <section id="diensten" className="pb-16 pt-16 md:pb-28 md:pt-32">
      <div className="mx-auto flex max-w-[1500px] flex-col gap-8 px-5 md:px-10 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
        <SectionHeader label={s.label} title={s.title} accent={s.accent} stacked />
        <Reveal className="max-w-xl lg:max-w-md">
          <p className="text-lg text-muted">{s.intro}</p>
        </Reveal>
      </div>

      <Reveal className="mt-10 md:mt-14">
        <div className="flex flex-col gap-1 [--h:clamp(320px,34vw,620px)] lg:h-[var(--h)] lg:flex-row lg:gap-1.5">
          {items.map((it, i) => {
            const on = active === i;
            const ratio = it.open.reduce((sum, p) => sum + p.ratio, 0);
            return (
              <a
                key={it.title}
                href="#portfolio"
                onClick={(e) => {
                  // On a touch screen the first tap unfolds the panel, the second one goes to the work.
                  if (!on) {
                    e.preventDefault();
                    e.stopPropagation(); // otherwise the smooth scroll still follows the link
                    setActive(i);
                    return;
                  }
                  window.dispatchEvent(new CustomEvent(FILTER_EVENT, { detail: it.soort }));
                }}
                onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && setActive(i)}
                data-cursor="Bekijk"
                style={{ "--r": ratio } as React.CSSProperties}
                className={`relative block overflow-hidden bg-black text-white transition-[height,flex-grow,flex-basis] duration-700 ease-[cubic-bezier(.22,1,.36,1)] lg:h-full lg:min-w-0 ${on ? "h-[calc(100vw/var(--r))] lg:grow-0 lg:basis-[calc(var(--h)*var(--r))]" : "h-28 lg:grow lg:basis-0"}`}
              >
                <span className="absolute left-0 top-0 flex h-[calc(100vw/var(--r))] w-screen lg:h-full lg:w-[calc(var(--h)*var(--r))]">
                  {it.open.map((p) => (
                    <span key={p.src} className="relative h-full basis-0" style={{ flexGrow: p.ratio }}>
                      <Image src={p.src} alt="" fill sizes="(min-width: 1024px) 55vw, 100vw" className={it.letterbox ? "object-contain" : "object-cover"} />
                    </span>
                  ))}
                </span>
                <Image
                  src={it.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className={`object-cover transition-opacity duration-500 ${on ? "opacity-0" : "opacity-100"} ${it.letterbox ? "scale-[1.32]" : ""}`}
                  style={{ objectPosition: it.position }}
                />
                <span className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent ${on ? "h-2/5" : "h-full lg:h-1/2"}`} />
                <span className="absolute inset-x-5 bottom-4 lg:inset-x-[1.4vw] lg:bottom-6">
                  <span className={`font-display block leading-[0.95] transition-[font-size] duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${on ? "text-4xl lg:text-[clamp(2.5rem,3.6vw,4rem)]" : "text-3xl lg:text-[clamp(1.1rem,1.75vw,2rem)]"}`}>{it.title}</span>
                  {on && (
                    <span className="mt-1 flex flex-wrap gap-x-5 text-sm leading-snug md:text-base">
                      <span className="text-white/85">{it.sub}</span>
                      <span className="font-semibold">Bekijk dit werk →</span>
                    </span>
                  )}
                </span>
              </a>
            );
          })}
        </div>
      </Reveal>

      <div className="mx-auto mt-8 flex max-w-[1500px] flex-col gap-3 px-5 text-lg sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-8 md:mt-10 md:px-10">
        <p className="max-w-3xl">{site.freelance.tekst}</p>
        <a href="#contact" className="font-semibold text-accent underline-offset-4 hover:underline">
          Vraag mijn beschikbaarheid →
        </a>
      </div>
    </section>
  );
}
