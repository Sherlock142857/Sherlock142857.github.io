import type { Link } from "./types";

export const site = {
  url: "https://sherlock142857.github.io/",
  name: "Zening Xuan",
  role: "Mathematics Undergraduate",
  school: "Fudan University",
  location: "Shanghai, China",
  timeZone: "Asia/Shanghai",
  contact: { label: "Contact", href: "mailto:xuanzening@126.com" } satisfies Link,
  socials: [] as Link[],
  description:
    "Zening Xuan’s personal index of mathematics, deep learning, quantitative research, video games, rock music, and other interests.",
};

export const labels = {
  index: "Personal Index",
  figure: "Fig.",
  preview: "Entry preview",
  layout: "Index layout",
  socials: "Social links",
  list: "List",
  grid: "Grid",
  previous: "Previous entry",
  next: "Next entry",
  back: "Back to index",
  contents: "On this page",
  enlarge: "Enlarge",
  gallery: "Image viewer",
  previousPhoto: "Previous image",
  nextPhoto: "Next image",
  close: "Close viewer",
  top: "Back to top",
  skip: "Skip to content",
  explore: "Scroll to explore",
  nextArticle: "Up next",
  notFound: "Page not found",
};

export const features = {
  motion: true,
  wheel: true,
  swipe: true,
  clock: true,
};
