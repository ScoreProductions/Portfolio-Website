"use client";

import Image from "next/image";
import { useState } from "react";
import { FILTER_EVENT, isVertical, site, youtubePreviewUrl } from "@/lib/site";
import { Corners } from "./Frame";
import { Reveal } from "./Reveal";
import SectionHeader from "./SectionHeader";

type Item = {
  title: string;
  sub: string;
  /** Portfolio filter this panel opens. */
  soort: string;
  image: string;
  position: string;
  /** Film still with black bars: zoomed in so they fall outside the panel. */
  letterbox?: boolean;
  video?: string;
  start?: number;
};

const s = site.services;
const items = s.items as Item[];

/** What Max makes, as five film strips: the active one opens up (and plays on hover); a click shows that kind of work. */
export default function Services() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState<number | null>(null);
  const [ready, setReady] = useState(false);

  const enter = (i: number, mouse: boolean) => {
    setActive(i);
    if (!mouse) return;
    setReady(false);
    setPlaying(i);
  };

  return (
    <section id="diensten" className="pb-16 pt-16 md:pb-28 md:pt-32">
      <div className="mx-auto flex max-w-[1500px] flex-col gap-8 px-5 md:px-10 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
        <SectionHeader label={s.label} title={s.title} accent={s.accent} stacked />
        <Reveal className="max-w-xl lg:max-w-md">
          <p className="text-lg text-muted">{s.intro}</p>
        </Reveal>
      </div>

      <Reveal className="mt-10 md:mt-14">
        <div className="flex flex-col gap-1 md:h-[clamp(380px,36vw,600px)] md:flex-row md:gap-1.5" onPointerLeave={() => setPlaying(null)}>
          {items.map((it, i) => {
            const on = active === i;
            const preview = playing === i && it.video ? youtubePreviewUrl(it.video, it.start ?? 5) : null;
            const vertical = isVertical({ video: it.video ?? "" });
            return (
              <a
                key={it.title}
                href="#portfolio"
                onClick={() => window.dispatchEvent(new CustomEvent(FILTER_EVENT, { detail: it.soort }))}
                onPointerEnter={(e) => enter(i, e.pointerType === "mouse")}
                onFocus={() => setActive(i)}
                data-cursor="Bekijk"
                style={{ "--grow": on ? 2.2 : 1 } as React.CSSProperties}
                className="relative block h-32 overflow-hidden bg-fg text-white transition-[flex-grow] duration-700 ease-[cubic-bezier(.22,1,.36,1)] md:h-auto md:min-w-0 md:basis-0 md:[flex-grow:var(--grow)]"
              >
                <Image
                  src={it.image}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 40vw, 100vw"
                  className={`object-cover ${it.letterbox ? "scale-[1.32]" : ""}`}
                  style={{ objectPosition: it.position }}
                />
                {preview && (
                  <span className="pointer-events-none absolute inset-0 overflow-hidden [container-type:size]">
                    <iframe
                      src={preview}
                      title=""
                      tabIndex={-1}
                      aria-hidden
                      allow="autoplay; encrypted-media"
                      onLoad={() => setTimeout(() => setReady(true), 900)}
                      className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 border-0 transition-opacity duration-700 ${it.letterbox ? "scale-[1.32]" : ""} ${ready ? "opacity-100" : "opacity-0"}`}
                      style={vertical ? { width: "max(100cqw, 56.25cqh)", height: "max(100cqh, 177.78cqw)" } : { width: "max(100cqw, 177.78cqh)", height: "max(100cqh, 56.25cqw)" }}
                    />
                  </span>
                )}
                <span className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/25 to-transparent md:bg-gradient-to-t md:from-black/85 md:via-black/10" />
                <span className={`absolute inset-0 hidden transition-opacity duration-500 md:block ${on ? "opacity-100" : "opacity-0"}`}>
                  <Corners both />
                </span>
                <span className="absolute inset-x-5 bottom-4 md:inset-x-5 md:bottom-7 lg:inset-x-7">
                  <span className="font-display block text-4xl leading-[0.95] md:text-[clamp(1.5rem,2.65vw,3rem)]">{it.title}</span>
                  <span className="mt-1 block text-sm leading-snug text-white/85 md:text-base">{it.sub}</span>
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
