import type { Entry } from "../types";
import cover from "../../assets/fields/deep-learning.jpg";

export const deepLearning: Entry = {
  id: "deep-learning",
  title: "Deep Learning",
  subtitle: "Learning the underlying structure of data.",
  cover: {
    src: cover,
    fit: "contain",
    alt: "A human profile constructed from polygonal wireframes.",
  },
  sections: [
    {
      heading: "Curiosity about LLMs",
      paragraphs: [
        "I first started learning deep learning because I was curious about how large language models actually work. The idea that a model could learn to understand and generate language from large amounts of data felt very different from the algorithms I had encountered before.",
        "My first experiment was much simpler: training a small neural network on MNIST to recognize handwritten digits. It was a simple project, but it gave me an important first impression of deep learning. Instead of writing down the rules for how a problem should be solved, I was giving the model data and letting it discover the useful patterns on its own. It felt like a completely different way of thinking about algorithms.",
      ],
    },
    {
      heading: "Mathematical Structures",
      paragraphs: [
        "LLMs were what initially brought me much deeper into deep learning, but they were not what made me stay. As I learned more, I became increasingly interested in the mathematical structures underneath these models: probability, geometry, continuous dynamics, and the ways complicated transformations can be described through relatively simple ideas.",
        "I became especially interested in diffusion models and flow matching. I like the connection between generative modeling and stochastic or ordinary differential equations, where a complicated generation process can be viewed as a trajectory in a data space. There is something satisfying about seeing a distribution gradually transform into another through a process that can be described so cleanly.",
      ],
    },
    {
      heading: "Skepticism",
      paragraphs: [
        "That interest also comes with some skepticism. More complicated models do not necessarily mean better understanding. A model can perform extremely well while still being difficult to interpret, and performance alone does not tell us exactly what structure it has learned.",
        "This is part of what keeps me interested in deep learning. I care about what these models can do, but I am also curious about why they work, what they are really learning, and how much of that we can understand.",
      ],
    },
    {
      heading: "Research",
      paragraphs: [
        "My research experience has given me the chance to look at deep learning from several different angles. In one project, I explored using discrete diffusion models to solve the Quadratic Assignment Problem. In another project, I worked on using flow matching models to generate fast neural network adversarial attacks. I also had an internship working on quantitative deep learning models.",
        "Across these projects, I became more familiar with different parts of the deep learning pipeline, from model design and training to optimization and evaluation. More importantly, they helped me see deep learning as a broad field with many different ways to approach many different questions.",
      ],
    },
  ],
};
