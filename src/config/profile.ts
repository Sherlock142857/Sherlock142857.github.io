import cover from "../assets/fields/about-me.jpg";
import type { Entry } from "./types";

// This is the public version. Keep private contact and employer details out of the repository.
export const profile = {
  id: "about-me",
  title: "Résumé",
  cover: {
    src: cover,
    alt: "A hiker sitting on a granite ledge overlooking a sunlit valley.",
  },
} satisfies Pick<Entry, "id" | "title" | "cover">;

export const overview = {
  introduction:
    "I’m a mathematics undergraduate at Fudan University. I study high-dimensional distributions and generative models for optimization.",
  github: "https://github.com/Sherlock142857",
  explore: "Explore my interests",
};

interface RecordItem {
  title: string;
  date?: string;
  subtitle?: string;
  details: string[];
}
interface ResumeSection {
  id: string;
  title: string;
  shortcut?: true | string;
  items: RecordItem[];
}

export const resume: ResumeSection[] = [
  {
    id: "education",
    shortcut: true,
    title: "Education",
    items: [
      {
        title: "Fudan University",
        date: "Sep 2023 – Jun 2027 (expected)",
        subtitle: "School of Mathematical Sciences",
        details: [
          "B.S. in Mathematics and Applied Mathematics, Mathematics Honors Program",
          "GPA 3.94/4.00 · Ranked 2nd of 156",
        ],
      },
      {
        title: "Fudan University",
        date: "Sep 2027 – Jun 2029 (expected)",
        subtitle: "School of Management",
        details: [
          "Admitted by recommendation to the professional master’s program in Applied Statistics, with a concentration in Data Science and Business Analytics (DSBA).",
        ],
      },
      {
        title: "University of California, Berkeley",
        date: "Sep – Dec 2025",
        details: ["Exchange student, Department of Mathematics"],
      },
    ],
  },
  {
    id: "experience",
    shortcut: true,
    title: "Internship",
    items: [
      {
        title: "Quantitative Research Intern",
        subtitle: "Deep Learning",
        details: [
          "Built a standardized multi-GPU pipeline to train and evaluate models that predict stock returns from daily cross-sectional data on Chinese A-shares. On the test set, the strategy achieved a higher annualized return than the benchmark.",
          "Compared mixture-of-experts (MoE) models out of sample, varying the expert configuration, model inputs, and network architecture to assess how well each design generalized.",
          "Designed and tested loss functions for return prediction. Examined how each objective changed the distribution of predicted returns and the resulting strategy performance.",
          "Developed statistical methods to examine relationships among input factors, model predictions, and realized returns in finer detail. Used the results to compare the performance and stability of architectures and loss functions and guide model selection.",
        ],
      },
    ],
  },
  {
    id: "research",
    shortcut: true,
    title: "Research Experience",
    items: [
      {
        title: "PGDFlow",
        subtitle: "Flow Matching for Gradient-Based Optimization",
        details: [
          "My research draws on ordinary and stochastic differential equations and probability flows to study how distributions evolve in diffusion and flow matching models.",
          "Contributed to method design and experimental analysis. The model learns a flow from noise to an input-conditioned distribution of solutions obtained by gradient optimization. It then approximates those solutions in a few forward passes.",
          "Across multiple image datasets, PGDFlow generated adversarial examples with higher success rates than single-step methods. It also ran faster at inference than projected gradient descent (PGD) while achieving comparable attack success.",
        ],
      },
    ],
  },
  {
    id: "projects",
    shortcut: true,
    title: "Projects",
    items: [
      {
        title: "Token Odyssey",
        subtitle: "Independent open-source project",
        details: [
          "Designed and built a multi-agent role-playing game in which humans and large language models (LLMs) can play together.",
          "Built the World Harness, a shared engine that validates actions, updates the game state, and records events. It derives a separate view for each character from those events, so each agent makes decisions using only the information available to its character.",
          "Implemented event replay and saved-game restoration to support reproducible runs.",
        ],
      },
    ],
  },
  {
    id: "honors",
    shortcut: "Honors",
    title: "Honors & Awards",
    items: [
      {
        title: "William Lowell Putnam Mathematical Competition",
        date: "Dec 2025",
        details: ["Honorable Mention, top 100 in the 86th competition."],
      },
      {
        title: "Chinese Mathematics Competitions for College Students",
        date: "Apr 2025",
        details: [
          "First Prize, 6th nationwide in the mathematics division of the 16th national finals.",
        ],
      },
      {
        title: "National Scholarship",
        date: "2023–2024 & 2024–2025",
        details: ["Fudan University"],
      },
    ],
  },
  {
    id: "coursework",
    title: "Selected Coursework",
    items: [
      {
        title: "Fudan University",
        subtitle: "A in all eight courses",
        details: [
          "Mathematical Analysis, Advanced Algebra, Mathematical Statistics, Honors Real Analysis, Stochastic Processes, Stochastic Analysis in Finance, Mathematical Modeling, and Ordinary Differential Equations.",
        ],
      },
      {
        title: "University of California, Berkeley",
        details: [
          "Data Structures (A) and Mathematical Methods for Optimization (A).",
          "Upper-division undergraduate seminar in Deep Learning for Visual Data.",
        ],
      },
    ],
  },
  {
    id: "skills",
    title: "Technical Skills",
    items: [
      {
        title: "Scientific computing",
        details: ["Python, NumPy, and pandas for numerical analysis and data processing."],
      },
      {
        title: "Deep learning",
        details: [
          "PyTorch model training and tuning, input pipeline optimization, training framework design, and experimental analysis.",
        ],
      },
      {
        title: "Computing environments",
        details: [
          "Linux and multi-GPU computing, including setup and maintenance of large-scale model training pipelines.",
        ],
      },
    ],
  },
];
