export const VERSION = "1.0";
export const dimensions = [
  {
    id: "P",
    name: "Prototyper",
    color: "#405B89",
    description:
      "Exploring new ideas, experimenting, and discovering possibilities.",
    exposure: "Exploring new ideas and building experiments.",
    work: "Try a time-boxed experiment, explore a new tool, or sketch several possible solutions.",
    reflection: "What would you explore if you did not have to finish it?",
    items: [
      "Exploring a completely new project idea.",
      "Creating a quick experiment to see whether an idea works.",
      "Discovering new possibilities using unfamiliar tools.",
      "Trying several solutions to an open-ended problem.",
      "Exploring ideas without necessarily completing them.",
    ],
  },
  {
    id: "B",
    name: "Builder",
    color: "#A45A38",
    description: "Transforming promising ideas into complete, usable products.",
    exposure: "Turning ideas into complete, usable solutions.",
    work: "Finish a small end-to-end project, connect working components, or release a usable first version.",
    reflection: "Which unfinished idea would feel rewarding to bring into use?",
    items: [
      "Turning a rough prototype into something others can use.",
      "Breaking a defined goal into manageable deliverables.",
      "Connecting separately working components into a complete solution.",
      "Completing the remaining work needed to make a project usable.",
      "Getting a small but complete version into someone's hands.",
    ],
  },
  {
    id: "S",
    name: "Sweeper",
    color: "#77736A",
    description: "Reducing complexity and improving existing implementations.",
    exposure: "Simplifying and improving existing implementations.",
    work: "Simplify a confusing interface, remove obsolete functionality, or consolidate duplicate code.",
    reflection: "Where could removing something make a project better?",
    items: [
      "Simplifying unnecessarily complicated code.",
      "Removing functionality that is no longer useful.",
      "Reorganizing a project so it is easier to understand.",
      "Eliminating redundant implementations.",
      "Making an existing interface less confusing.",
    ],
  },
  {
    id: "G",
    name: "Grower",
    color: "#4D7256",
    description: "Evolving existing products to better meet people's needs.",
    exposure: "Improving products based on feedback and usage.",
    work: "Talk with someone who uses a tool, investigate feedback, or compare two possible improvements.",
    reflection: "Whose experience would you like to understand more deeply?",
    items: [
      "Discovering what people find most valuable about an existing tool.",
      "Investigating why someone stopped using something.",
      "Improving a project based on feedback from its users.",
      "Experimenting with changes to make something more useful.",
      "Comparing how well different versions meet people's needs.",
    ],
  },
  {
    id: "M",
    name: "Maintainer",
    color: "#69536F",
    description: "Keeping existing systems dependable, secure, and scalable.",
    exposure: "Keeping existing systems dependable over time.",
    work: "Investigate a recurring failure, improve problem detection, or examine a potential security weakness.",
    reflection: "What would make a system you care about more dependable?",
    items: [
      "Investigating why something that previously worked has stopped working.",
      "Creating ways to detect problems before they affect others.",
      "Finding and addressing potential security weaknesses.",
      "Preparing an existing system to handle increasing demand.",
      "Keeping something dependable over a long period.",
    ],
  },
];
export const questions = dimensions.flatMap((d) =>
  d.items.map((text, i) => ({ id: d.id + (i + 1), dimension: d.id, text })),
);
export const scale = [
  "Strongly dislike",
  "Somewhat dislike",
  "Neither like nor dislike",
  "Somewhat enjoy",
  "Strongly enjoy",
];
export const exposureScale = [
  "No previous exposure",
  "Observed or learned about it",
  "Tried it personally",
  "Done it repeatedly",
];
