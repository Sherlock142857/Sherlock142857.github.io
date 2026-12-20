import type { ImageMetadata } from "astro";

export interface Artwork {
  src: ImageMetadata;
  alt: string;
  fit?: "cover" | "contain";
}

export interface Link {
  label: string;
  href: `https://${string}` | `mailto:${string}`;
}

export interface Section {
  heading?: string;
  paragraphs: string[];
  gallery?: (Artwork & { caption: string })[];
  quote?: { body: string; author: string };
  links?: Link[];
}

export interface Entry {
  id: string;
  title: string;
  subtitle: string;
  cover: Artwork;
  sections: Section[];
}
