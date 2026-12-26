import type { Entry } from "../types";
import cover from "../../assets/covers/other-interests.svg";

export const otherInterests: Entry = {
  id: "other-interests",
  title: "Other Interests",
  subtitle: "A collection of pursuits outside the main tracks.",
  cover: {
    src: cover,
    alt: "A tilted ring and a vermilion sphere float above stairs casting a zigzag shadow.",
  },
  sections: [
    {
      paragraphs: [
        "This is probably the most 'work-in-progress' part of my website. Some of these interests have stuck with me for years, while others are recent fascinations that might fade away in a few months.",
      ],
    },
    {
      heading: "Computer Graphics",
      paragraphs: [
        "My fascination with computer graphics grew naturally out of my love for video games. I found myself wondering how the worlds I spent so much time exploring were actually built beneath the surface. It is amazing to dive into the geometry, rendering, simulation, and all the underlying math that magically turns lines of code into breathtaking visuals.",
      ],
    },
    {
      heading: "AI Agents",
      paragraphs: [
        "I have also been really curious about AI agents lately, particularly the idea of building an RPG system driven entirely by Large Language Models (LLMs). For me, the exciting question isn’t just whether an AI can roleplay a character, but whether a network of these language-driven systems can actually simulate a world that feels persistent, truly responsive, and alive.",
      ],
    },
    {
      heading: "Cinema",
      paragraphs: [
        "Cinema is another form of immersion I deeply enjoy. There is something incredibly special about sitting in a dark theater, putting away my phone, and giving a film my undivided attention for a few hours. That sense of isolation is a beautiful part of the experience.",
        "To get the ultimate immersive experience, I even made the trip to authentic IMAX GT screens three times: watching Dune: Part Two at the China National Film Museum in Beijing, F1 at the Shenyang Science Center, and Avatar 3 at the AMC Metreon 16 in San Francisco.",
      ],
    },
    {
      heading: "Fingertip Hobbies",
      paragraphs: [
        "I have always enjoyed keeping my hands busy. I have been playing with Rubik’s cubes since I was a kid, but more recently, I’ve fallen down the rabbit hole of card magic and sleight of hand. There is something deeply satisfying about understanding and manipulating these tiny, intricate systems right at my fingertips.",
      ],
    },
    {
      paragraphs: [
        "Who knows? Some of these curiosities might eventually grow into serious projects, and some probably won’t.",
        "And that is completely fine. Not everything we do in life has to be 'useful'.",
      ],
    },
  ],
};
