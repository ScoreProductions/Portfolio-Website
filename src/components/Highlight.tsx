import Image from "next/image";
import Link from "next/link";
import { site, slugify, youtubeThumb } from "@/lib/site";
import { Corners } from "./Frame";
import { Reveal } from "./Reveal";

/** Position in the wanted order; titles that are not listed go last. */
const rank = (order: string[], title: string) => (order.includes(title) ? order.indexOf(title) : order.length);

/** Homepage spotlight on one project (set in site.json → highlight): what the client asked for and everything they got. */
export default function Highlight() {
  const h = site.highlight;
  const project = h && site.projects.find((p) => p.title === h.project);
  if (!h || !project) return null;
  const href = `/projecten/${slugify(project.title)}`;

  // Order of the video tiles in this block; the project page keeps its own order.
  const items = [...(project.items ?? [])].sort((a, b) => rank(h.volgorde, a.title) - rank(h.volgorde, b.title));

  return (
    <div id="uitgelicht" className="overflow-hidden rounded-3xl bg-accent text-white md:rounded-[2.5rem]">
      <div className="grid md:grid-cols-2">
        <div className="relative aspect-[4/5] overflow-hidden md:aspect-auto md:min-h-[640px]">
          <Image src={h.photo} alt={`Eigenaar Mike van ${project.title} aan het werk`} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover object-[50%_15%]" />
          <Corners both />
        </div>
        <Reveal className="flex flex-col justify-center px-5 py-14 md:px-12 md:py-24 lg:px-20">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/90">
            {h.label} · {project.title}
          </p>
          <h4 className="font-display mt-4 text-6xl leading-[0.92] md:text-7xl xl:text-8xl">
            <span className="block">{h.title}</span>
            <span className="block">{h.accent}</span>
          </h4>
          <p className="mt-6 max-w-xl text-lg leading-relaxed md:text-xl">{h.text}</p>
          <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-5">
            {h.facts.map((f) => (
              <div key={f.label} className="flex flex-col-reverse">
                <dt className="text-base">{f.label}</dt>
                <dd className="font-display text-7xl leading-[0.9] md:text-8xl">{f.getal}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link href={href} className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-accent transition-transform duration-300 hover:scale-105">
              Bekijk het hele verhaal →
            </Link>
            <Link href="#contact" className="font-semibold underline-offset-4 hover:underline">
              {h.knop}
            </Link>
          </div>
        </Reveal>
      </div>

      {!!items.length && (
        <ul className="grid grid-cols-2 gap-1 pt-1 md:grid-cols-5 md:gap-1.5 md:pt-1.5">
          {items.map((it, i) => {
            const thumb = it.thumbnail || (it.video && youtubeThumb(it.video));
            return (
              <li key={it.title} className={i === 0 ? "col-span-2 md:col-span-1" : ""}>
                <Link href={href} className="group relative block aspect-video overflow-hidden bg-fg md:aspect-[4/3]" data-cursor="Bekijk">
                  {thumb && <Image src={thumb} alt="" fill sizes="(min-width: 768px) 20vw, 50vw" className="object-cover object-[50%_35%] transition-transform duration-700 group-hover:scale-105" />}
                  <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                  <span className="absolute inset-x-4 bottom-3 text-sm font-semibold leading-tight md:text-base">{it.title}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
