import type { Metadata } from "next";
import { brand } from "@/data/brand";
import { articles, facts, jsonPath, profileUrl, profiles } from "@/data/profile";

type Page = "home" | "about";

const pages = {
  home: {
    title: `${brand.name} (@${brand.handle}) — ${brand.role}`,
    description: brand.bio,
    url: brand.url,
    markdown: "/index.md",
  },
  about: {
    title: `About ${brand.name} — Projects, writing and contact`,
    description: `Explore ${brand.name}’s work in AI adoption, his open source projects, articles on NoSleep Javascript and ways to contact @${brand.handle}.`,
    url: profileUrl,
    markdown: "/brand-facts.md",
  },
};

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
      type: "profile",
      username: brand.handle,
      locale: "en_US",
      url,
      siteName: brand.name,
      title,
      description,
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: pages.home.title }],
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

const person = {
  "@type": "Person",
  "@id": `${brand.url}/#person`,
  name: brand.name,
  alternateName: brand.handle,
  url: brand.url,
  jobTitle: brand.role,
  description: brand.bio,
  email: brand.email,
  homeLocation: { "@type": "Place", name: brand.location },
  knowsAbout: [...brand.expertise, ...brand.technologies],
  sameAs: profiles.map(({ url }) => url),
};

const author = { "@id": person["@id"] };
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
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      website,
      {
        "@type": "ProfilePage",
        "@id": `${url}#profile`,
        url,
        name: title,
        description,
        dateModified: brand.lastUpdated,
        inLanguage: "en",
        isPartOf: { "@id": website["@id"] },
        mainEntity: person,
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
          hasPart: {
            "@type": "FAQPage",
            "@id": `${profileUrl}#faq`,
            mainEntity: facts.questions.map(({ question, answer, url }) => ({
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
