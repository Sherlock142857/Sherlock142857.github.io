import type { Entry } from "../types";
import cover from "../../assets/covers/mathematics.svg";

export const mathematics: Entry = {
  id: "mathematics",
  title: "Mathematics",
  subtitle: "The language of the universe.",
  cover: {
    src: cover,
    alt: "Eight petals traced by overlapping black ellipses around a vermilion center.",
  },
  sections: [
    {
      heading: "Beginnings",
      paragraphs: [
        "My relationship with mathematics began in high school, when I started taking part in mathematical olympiad competitions. What drew me in at first was simply problem solving. I liked the feeling of being given a problem that seemed difficult or unfamiliar, and then gradually finding a way through it. Over time, that interest in solving problems grew into something deeper: I began to appreciate the beauty of mathematics itself, and the way a simple idea could lead to something unexpectedly rich.",
        "I eventually failed to achieve the results I had hoped for in those competitions. But that experience did not make me lose interest in mathematics. The competitions ended, but my curiosity about mathematics remained. In retrospect, the failure mattered much less than the fact that I had found something I genuinely enjoyed learning.",
      ],
    },
    {
      heading: "At University",
      paragraphs: [
        "At Fudan, mathematics gradually opened up into a much more fascinating world. It was no longer just a collection of problems to solve, but a language built from structures, definitions, and relationships. I came to see that this very ability—to unify diverse ideas through a handful of elegant principles—is what makes mathematics so profoundly beautiful.",
        "This is probably why I care so much about mathematical beauty. Mathematics is, in a sense, the language of the universe. What fascinates me is not only its ability to describe the world, it is also that mathematics can develop structures that are beautiful in their own right, sometimes long before we know what they might be useful for.",
      ],
    },
    {
      heading: "Favorite Theorem & Course",
      paragraphs: [
        "My favorite theorem is the Prime Number Theorem. Prime numbers arise from some of the most elementary questions about integers and divisibility, yet they lead to a remarkably deep question: how are the primes distributed among all integers? What I find astonishing is that this discrete and seemingly simple question eventually leads to a precise law of density, expressed through the natural logarithm. There is something deeply appealing about how a simple object can conceal such a rich pattern.",
        "My favorite course has been topology, which gave me a different way of thinking about structure. I liked the process of gradually setting aside what is superficial and asking what actually remains. The most striking moment for me was the introduction of the fundamental group. It showed me how a geometric object can have an algebraic structure hidden inside it, and how geometry and algebra can illuminate each other in a very natural way.",
      ],
    },
    {
      heading: "Full Circle",
      paragraphs: [
        "There is also a small piece of symmetry in my mathematical life that I find interesting. Years after my unsuccessful experience with mathematical competitions in high school, I went to UC Berkeley as an exchange student and found myself sitting in another competition room, this time for the Putnam. I ended up in the top 100, and Berkeley’s team received an Honorable Mention, ranked 6–10.",
        "The result itself is not particularly important to me. What stayed with me was the realization that mathematics had never really been about winning or losing a competition. The competitions were only where the story began. What remained was a lasting interest in mathematics as a way of seeing patterns, uncovering structure, and understanding the world through its own language.",
      ],
    },
  ],
};
