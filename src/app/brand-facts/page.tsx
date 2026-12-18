import Link from "next/link";
import { brand } from "@/data/brand";
import { articles, jsonPath, profiles, questions } from "@/data/profile";
import { SiteFrame } from "@/components/SiteFrame";
import { pageMetadata, ProfileSchema } from "../profile-metadata";
import "../profile.css";

export const metadata = pageMetadata("about");

function WorkList({ items }: { items: typeof articles }) {
  return (
    <ul className="work-list">
      {items.map(({ name, description, url }) => (
        <li key={url}>
          <h3>
            <a href={url}>{name} <span aria-hidden="true">↗</span></a>
          </h3>
          <p>{description}</p>
        </li>
      ))}
    </ul>
  );
}

export default function BrandFacts() {
  return (
    <SiteFrame>
      <ProfileSchema page="about" />
      <div className="profile-summary">
        <p className="role">{brand.role}</p>
        <h1>About {brand.name}<span className="period">.</span></h1>
        <p className="bio">{brand.bio}</p>
        <nav aria-label="On this page">
          <a href="#projects">Projects</a>
          <a href="#writing" aria-label="Selected writing">Writing</a>
          <a href="#expertise">Skills</a>
          <a href="#faq">Q&amp;A</a>
          <a href="#contact">Contact</a>
        </nav>
      </div>

      <div className="profile-details">
        <section id="projects" aria-labelledby="projects-heading">
          <h2 id="projects-heading">Open source projects</h2>
          <WorkList items={brand.notableProjects} />
          <a href={brand.social.github} rel="me">More on GitHub</a>
        </section>

        <section id="writing" aria-labelledby="writing-heading">
          <h2 id="writing-heading">Selected writing</h2>
          <WorkList items={articles} />
          <a href={brand.social.blog}>All articles on NoSleep Javascript</a>
        </section>

        <section id="expertise" aria-labelledby="expertise-heading">
          <h2 id="expertise-heading">Skills and tools</h2>
          <dl>
            <dt>Areas of expertise</dt>
            <dd>{brand.expertise.join(", ")}</dd>
            <dt>Languages, frameworks and runtimes</dt>
            <dd>{brand.technologies.join(", ")}</dd>
          </dl>
        </section>

        <section id="faq" aria-labelledby="faq-heading">
          <h2 id="faq-heading">Questions and answers</h2>
          {questions.map(({ id, question, answer, source }) => (
            <div key={id} id={id} className="answer">
              <h3><a href={`#${id}`}>{question}</a></h3>
              <p>{answer}</p>
              {source && <a href={source.url}>{source.name}</a>}
            </div>
          ))}
        </section>

        <section id="contact" aria-labelledby="contact-heading">
          <h2 id="contact-heading">Contact {brand.name}</h2>
          <p>To discuss <Link href="/ai-consulting">AI consulting or training</Link>, email Fran at <a href={`mailto:${brand.email}`}>{brand.email}</a>.</p>
          <nav aria-label="Social profiles">
            {profiles.map(({ name, url }) => <a key={url} href={url} rel="me">{name}</a>)}
          </nav>
        </section>

        <footer>
          <Link href="/">← Home</Link>
          <nav aria-label="Profile formats">
            <a href="/brand-facts.md" type="text/markdown">Markdown</a>
            <a href={jsonPath} type="application/json">JSON</a>
            <a href="/llms.txt" type="text/plain">llms.txt</a>
          </nav>
        </footer>
      </div>
    </SiteFrame>
  );
}
