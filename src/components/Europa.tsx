import europa from "@/content/europa.json";

/** Country shapes for the trip map; the visited countries are tinted red. Rendered on the server so the shapes stay out of the script. */
export default function Europa() {
  return (
    <g>
      {europa.map((l) => (
        <path key={l.naam} d={l.d} vectorEffect="non-scaling-stroke" strokeWidth={1} className={l.bezocht ? "fill-[#fbdcde] stroke-accent/40" : "fill-[#dcdfe2] stroke-white"} />
      ))}
    </g>
  );
}
