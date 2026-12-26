import type { Entry } from "../types";
import cover from "../../assets/covers/quantitative-research.svg";

export const quantitativeResearch: Entry = {
  id: "quantitative-research",
  title: "Quant Research",
  subtitle: "Turning ideas into testable signals.",
  cover: {
    src: cover,
    alt: "A vermilion signal weaves through mountain ridges of white traces on charcoal.",
  },
  sections: [
    {
      heading: "Why Quant",
      paragraphs: [
        "Quantitative research is one of the places where my interests in mathematics, statistics, and machine learning come together with a very unforgiving environment.",
        "A financial market does not care whether an idea is elegant. It does not care whether a model is fashionable, theoretically interesting, or technically sophisticated. It gives you noisy observations and asks a much simpler question: is there actually something there?",
        "That is part of what attracts me to the field. I like the idea that a hypothesis can be turned into something concrete, tested against data, and ultimately judged by evidence.",
      ],
    },
    {
      heading: "Experience & Lessons",
      paragraphs: [
        "I previously had an internship in quantitative research, where I worked on using deep learning to build stock-selection models from alpha signals. It was a useful experience, but perhaps more importantly, it made me more cautious about machine learning rather than less.",
        "In a research environment, it is easy to become fascinated by a sophisticated model and gradually let complexity stand in for evidence. In finance, that can become a problem very quickly.",
        "I have become increasingly interested in questions such as: What exactly is a model learning? Which information is actually driving its predictions? How much of its apparent performance is robust, and how much is an artifact of the data or the research process?",
        "I have not fully answered these questions yet, but I have come to believe that they matter more than simply designing a fancier model.",
      ],
    },
    {
      heading: "Interpretability",
      paragraphs: [
        "This is why I care about interpretability. Not because every model needs to be simple, but because I want to have some idea of what I am trusting. For me, quant research is more about building a process through which ideas can be tested, questioned, rejected, and improved.",
        "I am also exploring statistical and machine learning methods that often seem much simpler, rather than trying to solve every problem by putting it into a neural network.",
      ],
    },
    {
      heading: "Current Work",
      paragraphs: [
        "I am currently building my own quantitative research system. It is still very much a work in progress, which is probably the most honest description of it.",
        "But there is one requirement I am quite certain about: I need to understand what I am actually doing.",
      ],
    },
  ],
};
