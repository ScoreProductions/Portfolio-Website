import { site } from "@/lib/site";
import { Reveal } from "./Reveal";
import SectionHeader from "./SectionHeader";

/** How working together goes, in four steps (site.json → werkwijze). */
export default function Process() {
  const w = site.werkwijze;
  return (
    <section id="werkwijze" className="mx-auto max-w-[1500px] px-5 pt-16 md:px-10 md:pt-36">
      <SectionHeader label={w.label} title={w.title} accent={w.accent} />
      <ol className="mt-10 grid gap-8 sm:grid-cols-2 md:mt-14 md:gap-10 lg:grid-cols-4">
        {w.stappen.map((st, i) => (
          <li key={st.kop}>
            <Reveal delay={i * 0.06} className="h-full border-t-2 border-accent pt-5">
              <h3 className="text-xl font-semibold leading-snug md:text-2xl">{st.kop}</h3>
              <p className="mt-2 text-lg leading-relaxed text-fg/75">{st.tekst}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
