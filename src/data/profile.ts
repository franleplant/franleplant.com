import { brand } from "./brand";
import { consulting, consultingUrl } from "./consulting";

export const profileUrl = `${brand.url}/brand-facts`;
export const jsonPath = "/.well-known/brand-facts.json";

export const articles = [
  {
    name: "Secrets of a Tech Lead — Programming Principles",
    description: "How clarity, simplicity and consistency help a team read and maintain code.",
    url: `${brand.social.blog}programming-principles/`,
  },
  {
    name: "Breaking the iframe frontier — ibridge",
    description: "Why Fran built ibridge and how it handles messages between a page and an iframe.",
    url: `${brand.social.blog}ibridge/`,
  },
];

export const profiles = [
  { name: "GitHub", url: brand.social.github },
  { name: "LinkedIn", url: brand.social.linkedin },
  { name: "X (Twitter)", url: brand.social.x },
];

export const questions = [
  {
    id: "hire",
    question: "How can I hire Fran Guijarro for AI consulting?",
    answer: `Email ${brand.email} with a short description of your team and what you want to improve. You can hire Fran for AI adoption strategy, custom internal AI tools or hands-on AI training for engineers.`,
    source: { name: "AI consulting services", url: consultingUrl },
  },
  {
    id: "ai-adoption",
    question: "What does Fran do as an AI lead?",
    answer: `${brand.name} leads AI adoption at his company. His team develops internal AI tools and trains engineers to use AI in their day-to-day work. Fran’s areas of expertise include AI pair programming and autonomous coding agents.`,
  },
  {
    id: "ai-council",
    question: "How does Fran’s AI Council work?",
    answer: "AI Council sends one question to three models. One analyzes the evidence, one proposes creative options and one considers what’s practical. A fourth model weighs their responses and recommends a course of action.",
    source: { name: "AI Council on GitHub", url: `${brand.social.github}/ai-council` },
  },
  {
    id: "agentic-programming",
    question: "What is agentic programming?",
    answer: "In agentic programming, a developer gives a coding agent a goal and a way to check its work. For example, an agent can reproduce a bug, edit the code and rerun the failing test before a developer reviews the change.",
  },
  {
    id: "vibe-coding",
    question: "How does vibe coding differ from agentic programming?",
    answer: "Vibe coding means describing the result you want and judging the software by trying it out. Agentic programming describes how the work gets done. An agent can plan, edit and test code even when a developer reviews every line.",
  },
  {
    id: "ralph-wiggum-loop",
    question: "What is the Ralph Wiggum Loop?",
    answer: "Geoffrey Huntley’s Ralph Wiggum Loop repeatedly starts a coding agent with the same instructions. Each run can build on the files left by the previous run, even when the agent starts with a fresh context.",
    source: { name: "Geoffrey Huntley on Ralph", url: "https://ghuntley.com/ralph/" },
  },
];

export const facts = {
  name: brand.name,
  handle: brand.handle,
  url: brand.url,
  jobTitle: brand.role,
  location: brand.location,
  description: brand.bio,
  experienceYears: brand.experienceYears,
  expertise: brand.expertise,
  technologies: brand.technologies,
  notableProjects: brand.notableProjects,
  social: brand.social,
  email: brand.email,
  lastUpdated: brand.lastUpdated,
  consulting,
  articles,
  games: brand.games,
  links: {
    profile: profileUrl,
    consulting: consultingUrl,
    projects: `${profileUrl}#projects`,
    writing: `${profileUrl}#writing`,
    expertise: `${profileUrl}#expertise`,
    faq: `${profileUrl}#faq`,
    contact: `${profileUrl}#contact`,
    markdown: `${profileUrl}.md`,
    index: `${brand.url}/llms.txt`,
  },
  questions: questions.map(({ id, ...item }) => ({ ...item, url: `${profileUrl}#${id}` })),
};
