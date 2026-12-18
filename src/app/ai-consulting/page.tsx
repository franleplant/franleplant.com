import Link from "next/link";
import { Contact } from "@/components/Contact";
import { SiteFrame } from "@/components/SiteFrame";
import { brand } from "@/data/brand";
import { consulting } from "@/data/consulting";
import { pageMetadata, ProfileSchema } from "../profile-metadata";
import "../profile.css";

export const metadata = pageMetadata("consulting");

export default function Consulting() {
  const { title, introduction, services, project, questions, inquiry } = consulting;
  return (
    <SiteFrame>
      <ProfileSchema page="consulting" />
      <div className="profile-summary consulting-summary">
        <p className="role">{brand.name} · AI Lead</p>
        <h1>{title}<span className="period">.</span></h1>
        <p className="bio">{introduction}</p>
        <Contact label="Discuss a project" prompt={inquiry} />
        <nav aria-label="On this page">
          <a href="#ai-adoption-strategy">Strategy</a>
          <a href="#internal-ai-tools">Tools</a>
          <a href="#ai-training">Training</a>
          <a href="#faq">Q&amp;A</a>
        </nav>
      </div>

      <div className="profile-details">
        {services.map(({ id, name, description, example }, i) => (
          <section className="service" key={id} id={id} aria-labelledby={`${id}-heading`}>
            <h2 id={`${id}-heading`}>
              <span aria-hidden="true">0{i + 1}</span>
              <a href={`#${id}`}>{name}</a>
            </h2>
            <p>{description}</p>
            <p>{example}</p>
            {id === "internal-ai-tools" && (
              <aside>
                <p>{project.description}</p>
                <a href={project.url}>{project.name} <span aria-hidden="true">↗</span></a>
              </aside>
            )}
          </section>
        ))}

        <section id="faq" aria-labelledby="faq-heading">
          <h2 id="faq-heading">Working together</h2>
          {questions.map(({ id, question, answer }) => (
            <div key={id} id={id} className="answer">
              <h3><a href={`#${id}`}>{question}</a></h3>
              <p>{answer}</p>
            </div>
          ))}
        </section>

        <section id="contact" aria-labelledby="contact-heading">
          <h2 id="contact-heading">Hire {brand.name}</h2>
          <p>{inquiry}</p>
          <a href={`mailto:${brand.email}`}>{brand.email}</a>
        </section>

        <footer>
          <Link href="/">← Home</Link>
          <Link href="/brand-facts">About {brand.name} →</Link>
        </footer>
      </div>
    </SiteFrame>
  );
}
