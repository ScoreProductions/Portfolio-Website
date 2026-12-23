import europa from "@/content/europa.json";

/** Country shapes for the trip map; the visited countries are lighter. Rendered on the server so the shapes stay out of the script. */
export default function Europa() {
  return (
    <g vectorEffect="non-scaling-stroke">
      {europa.map((l) => (
        <path key={l.naam} d={l.d} vectorEffect="non-scaling-stroke" strokeWidth={1} className={l.bezocht ? "fill-white stroke-fg/25" : "fill-[#dcdfe2] stroke-white"} />
      ))}
    </g>
  );
}
