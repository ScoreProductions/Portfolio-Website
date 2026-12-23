import Image from "next/image";
import Link from "next/link";
import { isVertical, site, slugify, youtubeThumb } from "@/lib/site";
import { Reveal } from "./Reveal";
import SectionHeader from "./SectionHeader";

type Card = {
  id: string;
  /** Card background: red for tv, black for businesses. */
  color: string;
  button: string;
  project: string;
  label: string;
  title: string;
  /** Second line of the title. */
  accent?: string;
  text: string;
  photo: string;
  alt: string;
  position: string;
  facts: { getal: string; label: string }[];
  link: string;
  /** Small row under the text: photos or the videos that were made. */
  strip: { src: string; title?: string; vertical?: boolean }[];
};

/** Position in the wanted order; titles that are not listed go last. */
const rank = (order: string[], title: string) => (order.includes(title) ? order.indexOf(title) : order.length);
const thumbLabel = (title: string) => {
  const t = title.split(" · ").pop()!;
  return t[0].toUpperCase() + t.slice(1);
};

const n = site.nieuwste;
const h = site.highlight;
const videos = site.projects.find((p) => p.title === h.project)?.items ?? [];

const cards: Card[] = [
  {
    id: "nieuwste",
    color: "bg-accent",
    button: "bg-white text-accent",
    project: n.project,
    label: n.label,
    title: n.project,
    text: n.text,
    photo: n.photos[0],
    alt: `Max met de crew van ${n.project}`,
    position: "50% 35%",
    facts: n.facts as Card["facts"],
    link: "Bekijk het project",
    strip: n.photos.slice(1).map((src) => ({ src })),
  },
  {
    id: "uitgelicht",
    color: "bg-fg",
    button: "bg-accent text-white",
    project: h.project,
    label: h.project,
    title: h.title,
    accent: h.accent,
    text: h.text,
    photo: h.photo,
    alt: `Eigenaar Mike van ${h.project} aan het werk`,
    position: "50% 18%",
    facts: h.facts,
    link: "Bekijk het hele verhaal",
    strip: [...videos]
      .sort((a, b) => rank(h.volgorde, a.title) - rank(h.volgorde, b.title))
      .map((v) => ({ src: v.thumbnail || (v.video && youtubeThumb(v.video)) || "", title: thumbLabel(v.title), vertical: !!v.video && isVertical({ video: v.video, vertical: v.vertical }) }))
      .filter((v) => v.src),
  },
];

/** Two cards side by side: what Max does for tv (red) and for businesses (black). Texts: site.json → kanten, nieuwste, highlight. */
export default function Spotlight() {
  const k = site.kanten;

  return (
    <section className="mx-auto max-w-[1500px] px-5 pt-8 md:px-10 md:pt-12">
      <SectionHeader label={k.label} title={k.title} accent={k.accent} />
      <div className="mt-10 grid gap-14 md:mt-14 lg:grid-cols-2 lg:gap-x-6 lg:grid-rows-[auto_auto_1fr] lg:gap-y-0">
        {cards.map((c, i) => (
          <Reveal key={c.id} delay={i * 0.1} className="flex flex-col lg:row-span-3 lg:grid lg:grid-rows-subgrid">
            <h3 className="font-display text-4xl leading-[0.95] md:text-5xl">{k.items[i].kop}</h3>
            <p className="mb-6 mt-2 text-lg leading-snug text-muted">{k.items[i].tekst}</p>
            <Link id={c.id} href={`/projecten/${slugify(c.project)}`} data-cursor="Bekijk" className={`group flex grow flex-col overflow-hidden rounded-3xl text-white ${c.color}`}>
              <span className={`relative block aspect-[4/3] overflow-hidden xl:aspect-[3/2] ${c.strip.length ? "" : "grow"}`}>
                <Image src={c.photo} alt={c.alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" style={{ objectPosition: c.position }} />
              </span>
              <span className={`flex flex-col p-5 md:p-8 ${c.strip.length ? "grow" : ""}`}>
                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-white/80">{c.label}</span>
                <span className="font-display mt-2 block text-4xl leading-[0.95] md:text-5xl">
                  {c.title} {c.accent && <span className="block">{c.accent}</span>}
                </span>
                <span className="mt-3 block text-base leading-relaxed text-white/90 md:text-lg">{c.text}</span>
                <span className="mt-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-5 pt-6">
                  <span className="flex gap-6">
                    {c.facts.map((f) => (
                      <span key={f.label}>
                        <span className="font-display block text-4xl leading-none">{f.getal}</span>
                        <span className="text-sm text-white/80">{f.label}</span>
                      </span>
                    ))}
                  </span>
                  <span className={`rounded-full px-5 py-2.5 font-semibold transition-transform duration-300 group-hover:scale-105 ${c.button}`}>{c.link} →</span>
                </span>
              </span>
              {/* Photos: three upright ones. Videos: the upright one in the middle with the wide ones around it, so nothing gets cut off. */}
              {!!c.strip.length && (
              <span className={`grid aspect-[2.34] gap-1 ${c.strip[0]?.title ? "grid-flow-dense grid-cols-[0.889fr_0.5625fr_0.889fr] grid-rows-2" : "grid-cols-3"}`}>
                {c.strip.map((s) => (
                  <span key={s.src} className={`relative overflow-hidden ${s.vertical ? "col-start-2 row-span-2 row-start-1" : ""}`}>
                    <Image src={s.src} alt={s.title ?? ""} fill sizes="(min-width: 1024px) 20vw, 40vw" className="object-cover" />
                    {s.title && (
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-2 pb-1 pt-5 text-[11px] font-semibold md:px-3 md:pb-2 md:text-sm">{s.title}</span>
                    )}
                  </span>
                ))}
              </span>
              )}
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
