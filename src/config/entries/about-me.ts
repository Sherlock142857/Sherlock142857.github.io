import type { Entry } from "../types";
import cover from "../../assets/fields/about-me.jpg";

export const aboutMe: Entry = {
  id: "about-me",
  title: "About Me",
  subtitle: "Mathematics student and explorer.",
  cover: {
    src: cover,
    alt: "A hiker sitting on a granite ledge overlooking a sunlit valley.",
  },
  sections: [
    {
      heading: "Who am I?",
      paragraphs: [
        "I’m Zening Xuan. I’m currently an undergrad studying math at Fudan University, and I’m planning to stick around to finish my Master’s in Data Science here too.",
        "If I had to describe myself in one word, it would be “explorer.” I want to spend my life discovering the structure of the world, understanding how technology works, and sharing ideas with others.",
      ],
    },
    {
      heading: "What am I doing?",
      paragraphs: [
        "My days are split between work and play. Here you’ll find what I’m studying and working on, alongside the games, music, and other interests I keep coming back to.",
      ],
    },
    {
      heading: "What is this website for?",
      paragraphs: [
        "This isn’t a portfolio meant to show off my skills—you won’t find a list of awards or published papers here. It’s really just a place to get to know me better, from the things I’ve learned to my thoughts and interests. Thank you for visiting!",
      ],
    },
  ],
};
