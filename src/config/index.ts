import { profile } from "./profile";
import { mathematics } from "./entries/mathematics";
import { deepLearning } from "./entries/deep-learning";
import { quantitativeResearch } from "./entries/quantitative-research";
import { videoGames } from "./entries/video-games";
import { rockMusic } from "./entries/rock-music";
import { otherInterests } from "./entries/other-interests";

export const groups = [
  { title: "Academic Interests", entries: [mathematics, deepLearning, quantitativeResearch] },
  { title: "Life & Culture", entries: [videoGames, rockMusic, otherInterests] },
];
export const entries = groups.flatMap((group) => group.entries);

const ids = new Set(entries.map((entry) => entry.id));
if (
  groups.some((group) => !group.entries.length) ||
  ids.has(profile.id) ||
  ids.has("explore") ||
  ids.size !== entries.length ||
  entries.some((entry) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.id) || !entry.sections.length)
) {
  throw new Error("Use a unique lowercase slug and at least one section for each index entry.");
}

export const base = import.meta.env.BASE_URL;
export const explorePath = `${base}explore/`;
export const personalPath = (entry?: string) =>
  entry ? `${explorePath}?entry=${entry}` : explorePath;
export const entryPath = (id: string) => `${base}${id}/`;
export const formatNumber = (value: number) => String(value).padStart(2, "0");
export { site, labels, features } from "./site";
export const thumbnailSizes = "(max-width:760px) 32vw, (max-width:1800px) 23vw, 430px";
