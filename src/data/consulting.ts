import { brand } from "./brand";

export const consultingUrl = `${brand.url}/ai-consulting`;

const services = [
  {
    id: "ai-adoption-strategy",
    name: "AI adoption strategy",
    description: "I help leaders choose where to use AI, design a pilot and decide what results would justify a wider rollout.",
    example: "Say pull requests sit in review for days. If reviewers spend hours piecing together what changed, we could test AI summaries. If nobody knows who owns the review, I’d start by fixing how reviews get assigned.",
  },
  {
    id: "internal-ai-tools",
    name: "Internal AI tools",
    description: "I design and build custom AI tools that fit into your team’s existing workflow. We can test a prototype against past work before putting it in front of the team.",
    example: "For a review assistant, I’d link each claim in the summary to the relevant lines of code. We’d try it on a pull request with a subtle breaking change and see whether it flags the risk.",
  },
  {
    id: "ai-training",
    name: "AI training and workshops",
    description: "I run hands-on AI workshops built around tasks your team does every week. For developers, that includes giving coding agents enough context to tackle a bug and reviewing the code they write.",
    example: "In a debugging exercise, we might give an agent a bug report and ask it to write a failing test. Before accepting the fix, each engineer has to find a second case the first test missed.",
  },
].map(service => ({ ...service, url: `${consultingUrl}#${service.id}` }));

export const consulting = {
  url: consultingUrl,
  markdown: `${consultingUrl}.md`,
  title: "AI adoption consulting and training",
  introduction: `I’ve spent ${brand.experienceYears} years building software. Today I lead AI adoption at my company, where my team builds internal tools and trains engineers to use AI.`,
  services,
  project: {
    name: "AI Council on GitHub",
    url: `${brand.social.github}/ai-council`,
    description: "In my open source project AI Council, you can compare three models’ answers to the same question and see how a fourth weighs the trade-offs.",
  },
  questions: [
    {
      id: "existing-tools",
      question: "We already pay for AI tools. Where should we start?",
      answer: "Ask a teammate to walk through the last task where they gave up on the tool. What did they have to fix by hand? Bring that example to our first conversation so we can work through it together.",
    },
    {
      id: "build-or-train",
      question: "Do we need a custom AI tool or more training?",
      answer: "Try answering a real support question with your current AI tool and the right help article. If the answer is good, I’d teach the team how to repeat that process. If finding the article takes most of the time, I’d test a tool that looks it up and links to the source.",
    },
    {
      id: "measure-adoption",
      question: "How do we measure whether an AI pilot is working?",
      answer: "Pick one measure of time and one of quality before you start. For AI review summaries, compare how long it takes reviewers to give useful feedback on similar pull requests with and without summaries. Count how often reviewers have to correct a misleading summary.",
    },
    {
      id: "workshop",
      question: "Can we hire you for a single AI workshop?",
      answer: "Yes. Tell me who will attend, which tools they use and one task you’d like them to be able to do by the end. We can build the workshop around that task.",
    },
  ].map(item => ({ ...item, url: `${consultingUrl}#${item.id}` })),
  contact: `${consultingUrl}#contact`,
  inquiry: "Tell me about your team, a task you’d like to improve and what you’ve tried so far.",
};
