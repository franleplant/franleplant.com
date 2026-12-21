const name = "Fran Guijarro";
const handle = "franleplant";
const location = "Buenos Aires, Argentina";
const experienceYears = 13;
const github = `https://github.com/${handle}`;

export const brand = {
  name,
  handle,
  location,
  experienceYears,
  role: "Software Engineer & AI Lead",
  introduction: `I’ve spent ${experienceYears} years building software and now lead AI adoption at my company. You can hire me to plan your AI rollout, build internal AI tools or train your engineers.`,
  url: "https://www.franleplant.com",
  email: "hi@franleplant.com",
  bio: `${name} (@${handle}) is a software engineer and AI lead in ${location} with ${experienceYears} years of experience building software. He offers consulting on AI adoption strategy, builds internal AI tools and runs hands-on training for engineering teams.`,
  lastUpdated: "2026-12-18",
  games: "https://games.franleplant.com/",
  magazine: "https://berreta.franleplant.com/",
  social: {
    x: `https://x.com/${handle}`,
    linkedin: `https://www.linkedin.com/in/${handle}/`,
    github,
    blog: "https://nosleepjavascript.com/",
  },
  expertise: [
    "AI adoption strategy",
    "AI education and training",
    "Internal AI tools",
    "AI-native development",
    "Agentic programming",
    "Vibe coding",
    "Ralph Wiggum Loop",
    "Autonomous coding agents",
    "LLM-powered engineering",
    "AI pair programming",
    "Prompt engineering",
    "Human-AI collaboration",
  ],
  technologies: [
    "JavaScript",
    "TypeScript",
    "React",
    "Node.js",
    "Next.js",
    "Rust",
    "Haskell",
    "Python",
  ],
  notableProjects: [
    {
      name: "berreta_futura",
      description: "Berreta Futura: a printable A5 magazine and collectible AI model card deck on software and AI, built in Rust and Typst.",
    },
    {
      name: "ai-council",
      description: "A Next.js and TypeScript app that compares answers from three AI models and uses a fourth to recommend a course of action.",
    },
    {
      name: "ibridge",
      description: "A TypeScript library that lets a web page and an embedded iframe call each other’s functions with type checking.",
    },
    {
      name: "react-hoc-examples",
      description: "Runnable examples of higher-order components in React that show how to share behavior across components.",
    },
    {
      name: "nosleepjavascript-blog",
      description: "The source code and Markdown articles for NoSleep Javascript, a technical blog built with Hugo.",
    },
  ].map((project) => ({ ...project, url: `${github}/${project.name}` })),
} as const;
