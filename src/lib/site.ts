import content from "@/content/site.json";
import type { Halte } from "./kaart";

export type Project = {
  title: string;
  brand: string;
  roles: string[];
  /** Kind of work, used by the portfolio filter (see `soorten`). */
  soort: string[];
  functie: string;
  description: string;
  video: string;
  preview: string;
  thumbnail: string;
  tv?: boolean;
  /** How many tv productions this project counts for in the counter on /projecten (default 1), e.g. 2 for Hunted + Hunted VIPS. */
  tvAantal?: number;
  /** Small line under the title on the tile (items override it). */
  subtitle?: string;
  jaar?: string;
  timeline?: { label: string; date: string }[];
  kijk?: { label: string; url: string };
  /** Second where the muted hover preview of a YouTube video starts. */
  previewStart?: number;
  /** Portrait (9:16) video; defaults to true for YouTube Shorts links. */
  vertical?: boolean;
  /** Behind-the-scenes photos shown in the project modal. */
  photos?: string[];
  /** Heading above the photos (defaults to "Behind the scenes"). */
  photosLabel?: string;
  /** Team credits shown instead of the single "functie" line. */
  credits?: { name: string; role: string }[];
  /** Logo override when the brand name doesn't match a client in the logo list. */
  logo?: string;
  /** Production company the work was made through. */
  via?: string;
  /** Extra videos for the same client; the tile lets visitors swipe between them. */
  items?: ProjectItem[];
  /** Release date (YYYY-MM-DD) of a video that isn't public yet; the tile shows "Binnenkort online" until then. */
  binnenkort?: string;
  /** Leave out of the homepage teaser ("Geselecteerd werk"); still shown on /projecten, in filters and in "Meest recent". */
  nietOpHome?: boolean;
  /** Story on the project page, told in chapters: heading, text and the photos that go with it. */
  verhaal?: { kop: string; tekst: string; photos?: string[] }[];
  /** Trip on the project page: a map with stops, and photos that each belong to a stop (`halte` = index in `haltes`). */
  reis?: { label: string; haltes: Halte[]; slides: { photo: string; plek: string; tekst: string; halte: number }[] };
  /** Invitation at the top of the pop-up for projects with a full story on their page: three upright photos and one line. */
  teaser?: { kop: string; tekst: string; photos: string[] };
  /** Highlighted call-out on the project page, aimed at businesses like this client. */
  uitgelicht?: { kop: string; tekst: string; knop?: string };
};

export type ProjectItem = Partial<Pick<Project, "video" | "preview" | "thumbnail" | "functie" | "description" | "jaar" | "vertical" | "previewStart" | "binnenkort">> & { title: string };

/** Project merged with its n-th item (item 0 is the project itself). */
export function projectVariant(p: Project, n: number): Project & { subtitle?: string } {
  const item = p.items?.[n];
  if (!item) return p;
  const v = { ...p, ...item, title: p.title, subtitle: item.title };
  // Unreleased videos stay hidden: no player, thumbnail or hover preview until the release script publishes them.
  return item.binnenkort ? { ...v, video: "", preview: "", thumbnail: "" } : v;
}

/** Google review; `project` ties it to a project so it also shows on that tile and page. */
export type Review = { naam: string; tekst: string; bedrijf?: string; project?: string };

export const site = content as Omit<typeof content, "projects" | "recent" | "reviews"> & {
  projects: Project[];
  recent: string[];
  reviews: { score: string; aantal: number; link: string; items: Review[] };
};

export const reviewOf = (project: string) => site.reviews.items.find((r) => r.project === project);

/** Portfolio filters: what a client is looking for, instead of Max' role. */
export const soorten = ["Bedrijven", "Social", "Documentaire & film", "Fotografie", "TV"];

/** Event that lets other sections (the panels in "Wat ik maak") set the portfolio filter. */
export const FILTER_EVENT = "portfolio-filter";

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Logo from the client list whose name matches (or starts with) the given brand/company name. */
export function clientLogo(name?: string) {
  if (!name) return undefined;
  const n = norm(name);
  const c = site.clients.items.find((c) => c.logo && (norm(c.name) === n || norm(c.name).startsWith(n) || n.startsWith(norm(c.name))));
  return c?.logo || undefined;
}

/** Renders as the logo image when one exists, otherwise null (callers fall back to text). */
export function brandLogo(p: Pick<Project, "brand" | "logo">) {
  return p.logo ?? clientLogo(p.brand);
}

/** URL-friendly id for a project, used for /projecten/[slug]. */
export function slugify(title: string) {
  return title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, "en")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Turns a YouTube/Vimeo link into an embeddable URL; returns null for direct video files. */
export function embedUrl(url: string, autoplay = true) {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=${autoplay ? 1 : 0}&rel=0&modestbranding=1`;
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/([\da-f]+))?/);
  const hash = vimeo?.[2] ?? url.match(/[?&]h=([\da-f]+)/)?.[1];
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}?autoplay=${autoplay ? 1 : 0}&title=0&byline=0${hash ? `&h=${hash}` : ""}`;
  return null;
}

export function youtubeId(url: string) {
  return url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/)?.[1] ?? null;
}

/** Muted, chromeless, looping YouTube embed used as a hover preview on tiles. */
export function youtubePreviewUrl(url: string, start: number) {
  const id = youtubeId(url);
  if (!id) return null;
  const q = new URLSearchParams({ autoplay: "1", mute: "1", controls: "0", loop: "1", playlist: id, start: String(start), end: String(start + 8), playsinline: "1", rel: "0", modestbranding: "1", disablekb: "1", iv_load_policy: "3" });
  return `https://www.youtube-nocookie.com/embed/${id}?${q}`;
}

/** Muted, chromeless, endlessly looping YouTube embed for use as a background video. */
export function youtubeBackgroundUrl(url: string) {
  const id = youtubeId(url);
  if (!id) return null;
  const q = new URLSearchParams({ autoplay: "1", mute: "1", controls: "0", loop: "1", playlist: id, playsinline: "1", rel: "0", modestbranding: "1", disablekb: "1", iv_load_policy: "3" });
  return `https://www.youtube-nocookie.com/embed/${id}?${q}`;
}

export function isVertical(p: Pick<Project, "video" | "vertical">) {
  return p.vertical ?? /youtube\.com\/shorts\//.test(p.video);
}

/** Shorts for which YouTube never made the default portrait thumbnail; these use another still from the video. */
const shortsThumb: Record<string, string> = { bPTN79KO9l8: "oar3" };

export function youtubeThumb(url: string) {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  if (yt && /youtube\.com\/shorts\//.test(url)) return `https://i.ytimg.com/vi/${yt[1]}/${shortsThumb[yt[1]] ?? "oardefault"}.jpg`;
  return yt ? `https://i.ytimg.com/vi/${yt[1]}/maxresdefault.jpg` : null;
}

/** Short silent clip that belongs to a photo (site.json → clips); the photo is the still that shows while it loads. */
export const clipOf = (photo: string) => (site.clips as Record<string, string>)[photo] as string | undefined;
