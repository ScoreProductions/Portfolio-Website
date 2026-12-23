import Link from "next/link";
import { reviewOf, site, slugify, type Review } from "@/lib/site";
import SectionHeader from "./SectionHeader";

const r = site.reviews;

export function Stars({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <span role="img" aria-label="5 van de 5 sterren" className="inline-flex gap-0.5 text-[#fbbc04]">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
          <path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z" />
        </svg>
      ))}
    </span>
  );
}

function Name({ review }: { review: Review }) {
  return (
    <>
      <span className="font-semibold">{review.naam}</span>
      {review.bedrijf && <span className="text-muted"> · {review.bedrijf}</span>}
    </>
  );
}

function Card({ review, copy }: { review: Review; copy?: boolean }) {
  const cls = "flex h-full w-[min(82vw,400px)] flex-col rounded-3xl border border-line bg-white p-6 shadow-[0_12px_40px_rgba(0,0,0,0.06)] transition-[border-color,transform] duration-500 hover:-translate-y-1 hover:border-accent md:p-7";
  const body = (
    <>
      <Stars />
      <span className="mt-4 line-clamp-6 leading-relaxed">{review.tekst.replace(/\n+/g, " ")}</span>
      <span className="mt-auto pt-5 text-sm">
        <Name review={review} />
        <span className="mt-1 block font-semibold text-accent">{review.project ? "Bekijk het project →" : "Lees op Google ↗"}</span>
      </span>
    </>
  );
  const tab = copy ? -1 : undefined;
  return review.project ? (
    <Link href={`/projecten/${slugify(review.project)}`} tabIndex={tab} className={cls}>{body}</Link>
  ) : (
    <a href={r.link} target="_blank" rel="noopener noreferrer" tabIndex={tab} className={cls}>{body}</a>
  );
}

/** Google score plus the reviews drifting by; stands still on hover or focus, and can be swiped when motion is off. */
export default function Reviews() {
  return (
    <section id="reviews" className="overflow-hidden pt-20 md:pt-32">
      <div className="mx-auto flex max-w-[1500px] flex-col gap-6 px-5 md:flex-row md:items-end md:justify-between md:px-10">
        <SectionHeader label="Reviews" title="Wat klanten" accent="zeggen" />
        <a href={r.link} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4">
          <span className="font-display text-7xl leading-none md:text-8xl">{r.score}</span>
          <span>
            <Stars className="h-6 w-6" />
            <span className="mt-1 block text-muted transition-colors group-hover:text-accent">{r.aantal} reviews op Google ↗</span>
          </span>
        </a>
      </div>
      <div className="mt-10 pb-10 motion-reduce:overflow-x-auto md:mt-14">
        <div className="reviews-track flex w-max">
          {[false, true].map((copy) => (
            <ul key={String(copy)} aria-hidden={copy || undefined} className={`flex shrink-0 gap-4 pr-4 md:gap-6 md:pr-6 ${copy ? "motion-reduce:hidden" : ""}`}>
              {r.items.map((x) => (
                <li key={x.naam}>
                  <Card review={x} copy={copy} />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}

/** The client's own words, shown with the project they are about. */
export function ProjectReview({ project, large = false }: { project: string; large?: boolean }) {
  const review = reviewOf(project);
  if (!review) return null;
  return (
    <figure className={large ? "mt-20 rounded-3xl bg-fg px-7 py-10 text-white md:mt-28 md:px-14 md:py-14" : "rounded-2xl border border-line p-5"}>
      <Stars className={large ? "h-6 w-6" : "h-4 w-4"} />
      <blockquote className={large ? "mt-5 max-w-4xl space-y-4 text-xl leading-relaxed md:text-2xl" : "mt-3 space-y-3 leading-relaxed"}>
        {review.tekst.split(/\n+/).map((t) => (
          <p key={t}>{t}</p>
        ))}
      </blockquote>
      <figcaption className={large ? "mt-6" : "mt-4 text-sm"}>
        <span className="font-semibold">{review.naam}</span>
        <span className={large ? "text-white/75" : "text-muted"}> · {review.bedrijf}</span>
        <a href={r.link} target="_blank" rel="noopener noreferrer" className={`ml-3 underline-offset-4 hover:underline ${large ? "text-white/75" : "text-accent"}`}>
          Google-review ↗
        </a>
      </figcaption>
    </figure>
  );
}
