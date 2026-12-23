import type { Land } from "@/components/Vlag";

// Mercator cut-out from the North Sea to Florence, as a 1000 × 1000 square. src/content/europa.json (Natural Earth, public domain) uses the same projection.
const WEST = 2.2;
const EAST = 17.4;
const NORTH = 53.3;
const merc = (lat: number) => (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;
const K = 1000 / (EAST - WEST);

export type Halte = {
  naam: string;
  lat: number;
  lon: number;
  land: Land;
  /** How they got here from the previous stop; flights are drawn as a dashed curve. */
  vlucht?: boolean;
  /** Side of the dot the name is on. */
  label?: "links" | "rechts" | "boven" | "onder";
};

export const punt = (h: Pick<Halte, "lat" | "lon">) => ({ x: (h.lon - WEST) * K, y: (merc(NORTH) - merc(h.lat)) * K });
