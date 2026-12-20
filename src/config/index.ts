import { aboutMe } from "./entries/about-me";
import { mathematics } from "./entries/mathematics";
import { deepLearning } from "./entries/deep-learning";
import { quantitativeResearch } from "./entries/quantitative-research";
import { videoGames } from "./entries/video-games";
import { rockMusic } from "./entries/rock-music";
import { otherInterests } from "./entries/other-interests";

export const entries = [
  aboutMe,
  mathematics,
  deepLearning,
  quantitativeResearch,
  videoGames,
  rockMusic,
  otherInterests,
];

const ids = new Set(entries.map((entry) => entry.id));
if (
  !entries.length ||
  ids.size !== entries.length ||
  entries.some((entry) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.id) || !entry.sections.length)
) {
  throw new Error("Use a unique lowercase slug and at least one section for each index entry.");
}

export const base = import.meta.env.BASE_URL;
export const entryPath = (id: string) => `${base}${id}/`;
export const formatNumber = (value: number) => String(value).padStart(2, "0");
export { site, labels, features } from "./site";
