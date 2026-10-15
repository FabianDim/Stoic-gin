import content from "./silver-muse.json";

export interface MusePost {
  slug: string;
  title: string;
  date: string;
  image: string;
  imageAlt?: string;
  subtitle?: string;
  body: string | string[];
  layout?: "image-above" | "image-left" | "image-below";
  inset?: boolean;
  imageWidth?: number;
}

export const silverMuse = content;
export const musePosts = [...content.posts as MusePost[]].sort((a, b) => b.date.localeCompare(a.date));

export function postParagraphs(post: MusePost) {
  return (Array.isArray(post.body) ? post.body : post.body.split(/\n\s*\n/)).filter(p => p.trim());
}

export function archivePath(date: string) {
  return `/silver-muse/archives/${date.slice(5, 7)}-${date.slice(0, 4)}`;
}

export function archiveLabel(date: string) {
  return new Intl.DateTimeFormat("en-AU", {
    month: "long", year: "numeric", timeZone: "UTC",
  }).format(new Date(`${date.slice(0, 7)}-01T00:00:00Z`));
}

export function postDate(date: string) {
  const [year, month, day] = date.split("-");
  return `${Number(day)}/${Number(month)}/${year}`;
}
