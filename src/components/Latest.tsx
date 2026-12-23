import Image from "next/image";
import Link from "next/link";
import { site, slugify } from "@/lib/site";
import { Reveal } from "./Reveal";

/** Homepage block for the most recent project (set in site.json → nieuwste). Swap the content there for the next one. */
export default function Latest() {
  const n = site.nieuwste;
  const project = n && site.projects.find((p) => p.title === n.project);
  if (!n || !project) return null;
  const href = `/projecten/${slugify(project.title)}`;
  const [main, ...rest] = n.photos;

  return (
    <div id="nieuwste" className="overflow-hidden rounded-3xl bg-fg text-white md:rounded-[2.5rem]">
      <div className="grid items-center gap-12 px-5 py-10 md:grid-cols-[1fr_1.25fr] md:gap-14 md:p-14">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/70">
            {n.label} · {project.brand.split(" · ")[0]}
          </p>
          <h4 className="font-display mt-4 text-6xl leading-[0.92] md:text-7xl xl:text-8xl">{project.title}</h4>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/85 md:text-xl">{n.text}</p>
          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-5">
            {n.facts.map((f) => (
              <div key={f.label} className="flex flex-col-reverse">
                <dt className="text-base text-white/70">{f.label}</dt>
                <dd className="font-display text-6xl leading-[0.9] md:text-7xl">{f.getal}</dd>
              </div>
            ))}
          </dl>
          <Link href={href} className="mt-10 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-white transition-transform duration-300 hover:scale-105">
            Bekijk de hele reis →
          </Link>
        </Reveal>
        <Reveal delay={0.1}>
          <Link href={href} className="group block" data-cursor="Bekijk">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
              <Image src={main} alt="Max met Michella Kox, Sjorleone en de crew op de Karelsbrug in Praag" fill sizes="(min-width: 768px) 55vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3 md:mt-4 md:gap-4">
              {rest.map((src) => (
                <div key={src} className="relative aspect-[4/5] overflow-hidden rounded-2xl">
                  <Image src={src} alt="" fill sizes="(min-width: 768px) 18vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                </div>
              ))}
            </div>
          </Link>
        </Reveal>
      </div>
    </div>
  );
}
