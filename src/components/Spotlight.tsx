import type { ReactNode } from "react";
import { site } from "@/lib/site";
import Highlight from "./Highlight";
import Latest from "./Latest";
import { Reveal } from "./Reveal";
import SectionHeader from "./SectionHeader";

/** One heading above two project cards: what Max does for tv (black) and for businesses (red). Texts: site.json → kanten. */
export default function Spotlight() {
  const k = site.kanten;
  const cards: ReactNode[] = [<Latest key="tv" />, <Highlight key="bedrijven" />];

  return (
    <section className="mx-auto max-w-[1500px] px-5 pt-8 md:px-10 md:pt-12">
      <SectionHeader label={k.label} title={k.title} accent={k.accent} stacked />
      {k.items.map((it, i) => (
        <div key={it.kop} className={i ? "mt-20 md:mt-32" : "mt-12 md:mt-20"}>
          <Reveal className="mb-6 grid gap-2 border-t border-line pt-6 md:mb-8 md:grid-cols-2 md:items-end md:gap-16">
            <h3 className="font-display text-4xl leading-[0.95] md:text-6xl">{it.kop}</h3>
            <p className="max-w-xl text-lg leading-relaxed text-muted">{it.tekst}</p>
          </Reveal>
          {cards[i]}
        </div>
      ))}
    </section>
  );
}
