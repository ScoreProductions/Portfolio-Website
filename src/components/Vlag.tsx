export type Land = "NL" | "DE" | "IT" | "BE" | "CZ";
export const landNaam: Record<Land, string> = { NL: "Nederland", DE: "Duitsland", IT: "Italië", BE: "België", CZ: "Tsjechië" };

const banen: Record<Exclude<Land, "CZ">, { staand?: boolean; kleuren: string[] }> = {
  NL: { kleuren: ["#ae1c28", "#fff", "#21468b"] },
  DE: { kleuren: ["#000", "#d00", "#ffce00"] },
  IT: { staand: true, kleuren: ["#009246", "#fff", "#ce2b37"] },
  BE: { staand: true, kleuren: ["#000", "#fae042", "#ed2939"] },
};

/** Small country flag, drawn because Windows does not show flag emoji. */
export default function Vlag({ land, className = "h-3 w-[18px]" }: { land: Land; className?: string }) {
  return (
    <svg viewBox="0 0 18 12" role="img" aria-label={landNaam[land]} className={`inline-block shrink-0 rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.15)] ${className}`}>
      {land === "CZ" ? (
        <>
          <path fill="#fff" d="M0 0h18v6H0z" />
          <path fill="#d7141a" d="M0 6h18v6H0z" />
          <path fill="#11457e" d="M0 0l9 6-9 6z" />
        </>
      ) : (
        banen[land].kleuren.map((k, i) => <rect key={k} fill={k} {...(banen[land].staand ? { x: i * 6, y: 0, width: 6, height: 12 } : { x: 0, y: i * 4, width: 18, height: 4 })} />)
      )}
    </svg>
  );
}
