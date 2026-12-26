import type { Entry } from "../types";
import cover from "../../assets/covers/video-games.svg";
import er from "../../assets/detail/er.jpg";
import ds3 from "../../assets/detail/ds3.jpg";
import ds from "../../assets/detail/ds.jpg";
import tlou from "../../assets/detail/tlou.jpg";
import gris from "../../assets/detail/gris.jpg";
import edith from "../../assets/detail/edith.jpg";

export const videoGames: Entry = {
  id: "video-games",
  title: "Video Games",
  subtitle: "Interactive systems, emergent complexity.",
  cover: {
    src: cover,
    alt: "A lone explorer stands on an endless staircase above floating arches.",
  },
  sections: [
    {
      heading: "More than Relaxation",
      paragraphs: [
        "For me, playing games is about much more than just relaxing. More often than not, it is a way to experience entirely different worlds in the most comprehensive way possible, allowing me to live out countless different lives within our limited time.",
      ],
    },
    {
      heading: "FromSoftware",
      paragraphs: [
        "FromSoftware’s games are always fascinating yet dangerous. What captivates me the most is their incredible environmental design and how meticulously they polish the exploration experience.",
        "Their artists have a deeply imaginative way of expressing architectural structures. They often break the laws of physics to create breathtaking, monumental buildings, pushing medieval darkness, decay, and grotesque beauty as far as their imagination allows.",
        "When it comes to exploration, they are masters at guiding you through subtle environmental details. Yet, at the same time, the game constantly reminds you that you are in a harsh and cruel world. You have to observe, get lost, fail, and eventually learn to survive, making every discovery feel incredibly rewarding.",
      ],
      gallery: [
        {
          src: er,
          caption: "Elden Ring",
          alt: "Storm clouds over the towers of a fortress.",
        },
        {
          src: ds3,
          caption: "Dark Souls III",
          alt: "An armored knight raises a sword in battle.",
        },
      ],
    },
    {
      heading: "Death Stranding",
      paragraphs: [
        "Hideo Kojima’s Death Stranding offers a completely different kind of experience, but I love it just as much.",
        "Instead of just using “connection” as a narrative theme, Kojima turns it into something you actually experience. Through asynchronous multiplayer, shared structures, and small acts of kindness like leaving a ladder or giving a “like,” strangers can help each other without ever meeting face-to-face. You don’t just hear that people are connected—you truly feel it.",
        "That is what makes the game so special to me. It takes an abstract idea about human connection and turns it into a real, rewarding mechanic, making the simple act of helping a stranger feel incredibly meaningful.",
      ],
      gallery: [
        {
          src: ds,
          caption: "Death Stranding",
          alt: "A lone porter surveys a rocky mountain pass.",
        },
      ],
    },
    {
      heading: "Other Favorites",
      paragraphs: [
        "I also love The Last of Us Part I, Gran Turismo, Stellar Blade, and a number of smaller independent games such as Balatro and What Remains of Edith Finch. They are very different games, but they all carry a strong authorial vision. Whether it’s through unique gameplay mechanics, striking art styles, gripping narratives, or beautiful music, each of them offers me a truly unique and memorable experience.",
      ],
      gallery: [
        {
          src: tlou,
          caption: "The Last of Us Part I",
          alt: "Two figures look out over a city reclaimed by trees.",
        },
        {
          src: gris,
          caption: "GRIS",
          alt: "A tiny figure on an outstretched hand in a watercolor landscape.",
        },
        {
          src: edith,
          caption: "What Remains of Edith Finch",
          alt: "Light pouring through a doorway into a room full of keepsakes.",
        },
      ],
    },
    {
      heading: "Physical Collecting",
      paragraphs: [
        "The more abstract and digital my academic life becomes, the more I find myself drawn to tangible things in everyday life. To explain why I started collecting physical games and CDs, I want to borrow a quote from Hideo Kojima that resonates deeply with me.",
      ],
      quote: {
        body: "Eventually, even digital data itself will become something that individuals can no longer own independently. If some major change or accident were to occur in the world—whether involving nations, governments, ideologies, or social trends—it could suddenly become impossible to access that data. I would no longer be free to access the many films, books, and pieces of music I have loved. I would become one of those who possess nothing. That frightens me. This isn’t about materialism or the desire to own things.",
        author: "Hideo Kojima",
      },
    },
  ],
};
