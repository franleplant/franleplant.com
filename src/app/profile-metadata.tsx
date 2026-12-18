import type { Metadata } from "next";
import { brand } from "@/data/brand";
import { consulting } from "@/data/consulting";
import { articles, facts, jsonPath, profileUrl, profiles } from "@/data/profile";

const pages = {
  home: {
    title: `${brand.name} — AI Adoption Consultant & Software Engineer`,
    description: `Hire ${brand.name}, a Buenos Aires–based AI lead with ${brand.experienceYears} years in software, for AI adoption strategy, internal AI tools and hands-on developer training.`,
    url: brand.url,
    markdown: "/index.md",
  },
  consulting: {
    title: `${consulting.title} — ${brand.name}`,
    description: `Work with ${brand.name} on your AI adoption strategy, a custom internal AI tool or a hands-on workshop. See sample projects and get in touch.`,
    url: consulting.url,
    markdown: consulting.markdown,
  },
  about: {
    title: `About ${brand.name} — Projects, writing and contact`,
    description: `Explore ${brand.name}’s work in AI adoption, his open source projects, articles on NoSleep Javascript and ways to contact @${brand.handle}.`,
    url: profileUrl,
    markdown: "/brand-facts.md",
  },
};

type Page = keyof typeof pages;

export function pageMetadata(page: Page): Metadata {
  const { title, description, url, markdown } = pages[page];
  return {
    title,
    description,
    alternates: {
      canonical: url,
      types: { "text/markdown": markdown, "application/json": jsonPath },
    },
    openGraph: {
      ...(page === "consulting" ? { type: "website" } : { type: "profile", username: brand.handle }),
      locale: "en_US",
      url,
      siteName: brand.name,
      title,
      description,
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: `${brand.name} — ${brand.role}` }],
    },
    twitter: {
      card: "summary_large_image",
      creator: `@${brand.handle}`,
      title,
      description,
      images: ["/og-image.png"],
    },
  };
}

const author = { "@id": `${brand.url}/#person` };
const services = consulting.services.map(({ url, name, description }) => ({
  "@type": "Service",
  "@id": url,
  url,
  name,
  description,
  provider: author,
}));

const person = {
  "@type": "Person",
  ...author,
  name: brand.name,
  alternateName: brand.handle,
  url: brand.url,
  jobTitle: brand.role,
  description: brand.bio,
  email: brand.email,
  homeLocation: { "@type": "Place", name: brand.location },
  knowsAbout: [...brand.expertise, ...brand.technologies],
  sameAs: profiles.map(({ url }) => url),
  makesOffer: services.map(service => ({
    "@type": "Offer",
    url: service.url,
    itemOffered: { "@id": service["@id"] },
  })),
};

const website = {
  "@type": "WebSite",
  "@id": `${brand.url}/#website`,
  name: brand.name,
  alternateName: brand.handle,
  url: brand.url,
  author,
};

export function ProfileSchema({ page }: { page: Page }) {
  const { title, description, url } = pages[page];
  const questions = page === "consulting" ? consulting.questions : facts.questions;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      website,
      ...services,
      {
        ...(page === "consulting" ? {
          "@type": "WebPage",
          "@id": `${url}#page`,
          author: person,
          mainEntity: services.map(service => ({ "@id": service["@id"] })),
        } : {
          "@type": "ProfilePage",
          "@id": `${url}#profile`,
          mainEntity: person,
        }),
        url,
        name: title,
        description,
        dateModified: brand.lastUpdated,
        inLanguage: "en",
        isPartOf: { "@id": website["@id"] },
        ...(page === "about" && {
          mentions: [
            ...brand.notableProjects.map((project) => ({
              "@type": "SoftwareSourceCode",
              ...project,
              codeRepository: project.url,
              author,
            })),
            ...articles.map((article) => ({ "@type": "BlogPosting", ...article, author })),
          ],
        }),
        ...(page !== "home" && {
          hasPart: {
            "@type": "FAQPage",
            "@id": `${url}#faq`,
            mainEntity: questions.map(({ question, answer, url }) => ({
              "@type": "Question",
              "@id": url,
              name: question,
              acceptedAnswer: { "@type": "Answer", text: answer },
            })),
          },
        }),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
