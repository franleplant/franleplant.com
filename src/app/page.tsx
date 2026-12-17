"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { Bonsai } from "@/components/Bonsai";
import { Contact } from "@/components/Contact";
import { LogoIcon } from "@/components/LogoIcon";
import { brand } from "@/data/brand";

const RocketGame = dynamic(() => import("@/components/RocketGame").then((module) => module.RocketGame));

function TwitterIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 13 13 3M3.5 3H13v9.5" />
    </svg>
  );
}

function LocalTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const clock = new Intl.DateTimeFormat("en-GB", {
      timeZone: "America/Argentina/Buenos_Aires",
      timeStyle: "medium",
    });
    const tick = () => setTime(clock.format(new Date()));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="location">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <ellipse cx="12" cy="12" rx="4.5" ry="10" />
        <path d="M2 12h20" />
      </svg>
      {brand.location}
      <time aria-label="Local time in Buenos Aires">{time}</time>
    </div>
  );
}

export default function Home() {
  const [light, setLight] = useState(false);
  const [playing, setPlaying] = useState(false);
  const exitGame = useCallback(() => setPlaying(false), []);
  const [firstName, lastName] = brand.name.split(" ");

  useEffect(() => {
    try {
      setLight(localStorage.getItem("theme") === "light");
    } catch {
      // The browser may block site storage.
    }
  }, []);

  function switchTheme() {
    setLight(!light);
    try {
      localStorage.setItem("theme", light ? "dark" : "light");
    } catch {
      // The switch still works for this visit.
    }
  }

  return (
    <div className="home" data-theme={light ? "light" : "dark"}>
      <div className="frame" inert={playing}>
        <header className="header">
          <button
            className="wordmark"
            title="Play Asteroids"
            aria-label="franleplant — Play Asteroids"
            onClick={() => setPlaying(true)}
          >
            <LogoIcon />
            {brand.handle}
          </button>
          <nav aria-label="More from franleplant">
            <a href={brand.social.blog} target="_blank" rel="noopener noreferrer">
              Writing <Arrow />
            </a>
            <a href="https://games.franleplant.com/" target="_blank" rel="noopener noreferrer">
              Games <Arrow />
            </a>
            <button
              className="theme-toggle"
              aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
              onClick={switchTheme}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {light ? (
                  <path d="M21 13A9.3 9.3 0 0 1 11 3a9.2 9.2 0 1 0 10 10Z" />
                ) : (
                  <>
                    <circle cx="12" cy="12" r="4.5" />
                    <path d="M12 1v2m0 18v2M1 12h2m18 0h2M4.23 4.23l1.41 1.41m12.72 12.72 1.41 1.41m0-15.54-1.41 1.41M5.64 18.36l-1.41 1.41" />
                  </>
                )}
              </svg>
            </button>
          </nav>
        </header>

        <main className="hero">
          <div className="intro">
            <p className="role">
              <svg viewBox="0 0 22 18" aria-hidden="true">
                <path d="m2 3 6 6-6 6M11 15h9" />
              </svg>
              {brand.role}
            </p>
            <h1>
              {firstName}{" "}
              <span>
                {lastName}
                <span className="period">.</span>
              </span>
            </h1>
            <p className="bio">{brand.introduction}</p>
            <div className="actions">
              <Contact />
              <div className="socials">
                <a
                  href={brand.social.github}
                  aria-label="GitHub"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <GitHubIcon />
                </a>
                <a
                  href={brand.social.linkedin}
                  aria-label="LinkedIn"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <LinkedInIcon />
                </a>
                <a
                  href={brand.social.x}
                  aria-label="X (Twitter)"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <TwitterIcon />
                </a>
              </div>
            </div>
          </div>
          <Bonsai light={light} />
        </main>

        <footer className="footer">
          <LocalTime />
          <span>
            © {new Date().getFullYear()} {brand.handle}
          </span>
        </footer>
      </div>
      {playing && (
        <RocketGame onExit={exitGame} startX={window.innerWidth / 2} startY={window.innerHeight / 2} />
      )}

      {/* JSON-LD: Person */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: brand.name,
            alternateName: brand.handle,
            url: brand.url,
            jobTitle: brand.role,
            description: brand.bio,
            email: brand.email,
            image: `${brand.url}/og-image.png`,
            knowsAbout: brand.knowsAbout,
            hasOccupation: {
              "@type": "Occupation",
              name: brand.role,
              skills: brand.expertise.join(", "),
            },
            sameAs: [brand.social.x, brand.social.linkedin, brand.social.github, brand.social.blog],
          }),
        }}
      />
      {/* JSON-LD: WebSite */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: brand.name,
            alternateName: brand.handle,
            url: brand.url,
            description: brand.bio,
            author: {
              "@type": "Person",
              name: brand.name,
            },
          }),
        }}
      />
    </div>
  );
}
