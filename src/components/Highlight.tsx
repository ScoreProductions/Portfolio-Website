import Image from "next/image";
import Link from "next/link";
import { site, slugify } from "@/lib/site";
import { Reveal } from "./Reveal";
import SectionHeader from "./SectionHeader";

type HighlightContent = {
  project: string;
  label: string;
  title: string;
  accent?: string;
  text: string;
  photos: string[];
  facts: string[];
  knop?: string;
};

/** Homepage spotlight on one project (set in site.json → highlight), aimed at the kind of client it speaks to. */
export default function Highlight() {
  const h = (site as unknown as { highlight?: HighlightContent }).highlight;
  const project = h && site.projects.find((p) => p.title === h.project);
  if (!h || !project) return null;
  const href = `/projecten/${slugify(project.title)}`;
  const [main, ...rest] = h.photos;

  return (
    <section id="uitgelicht" className="mx-auto max-w-[1500px] px-5 pb-16 md:px-10 md:pb-36">
      <SectionHeader label={h.label} title={h.title} accent={h.accent} />
      <div className="mt-10 grid gap-8 md:mt-16 md:grid-cols-[1.4fr_1fr] md:gap-14">
        <Reveal>
          <Link href={href} className="group block" data-cursor="Bekijk">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-line">
              <Image src={main} alt={`${project.title} — uitgelicht project`} fill sizes="(min-width: 768px) 58vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <span className="absolute left-4 top-4 rounded-full bg-accent px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-white md:left-6 md:top-6">{project.brand}</span>
            </div>
          </Link>
          {!!rest.length && (
            <div className="mt-3 grid grid-cols-3 gap-3 md:mt-4 md:gap-4">
              {rest.slice(0, 3).map((src) => (
                <Link key={src} href={href} className="group relative aspect-square overflow-hidden rounded-2xl bg-line">
                  <Image src={src} alt={`${project.title} — sfeerbeeld`} fill sizes="(min-width: 768px) 19vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                </Link>
              ))}
            </div>
          )}
        </Reveal>

        <Reveal delay={0.1} className="flex flex-col justify-center">
          <div className="space-y-5 text-lg leading-relaxed text-fg/80 md:text-xl">
            {h.text.split(/\n\n+/).map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
          <ul className="mt-8 flex flex-wrap gap-2">
            {h.facts.map((f) => (
              <li key={f} className="rounded-full border border-line px-4 py-2 text-sm font-medium">{f}</li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link href={href} className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-white transition-transform duration-300 hover:scale-105">
              Bekijk het hele verhaal →
            </Link>
            <Link href="#contact" className="font-semibold text-fg underline-offset-4 hover:text-accent hover:underline">
              {h.knop ?? "Plan een kennismaking"}
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
