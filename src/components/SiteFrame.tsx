"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Bonsai } from "@/components/Bonsai";
import { LogoIcon } from "@/components/LogoIcon";
import { brand } from "@/data/brand";

const RocketGame = dynamic(() => import("@/components/RocketGame").then((module) => module.RocketGame));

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

export function SiteFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const home = pathname === "/";
  const [light, setLight] = useState(false);
  const [playing, setPlaying] = useState(false);
  const exitGame = useCallback(() => setPlaying(false), []);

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
        <a href="#main" className="skip-link">Skip to content</a>
        <header className="header">
          {home ? (
            <button
              className="wordmark"
              title="Play Asteroids"
              aria-label="franleplant — Play Asteroids"
              onClick={() => setPlaying(true)}
            >
              <LogoIcon />
              <span>{brand.handle}</span>
            </button>
          ) : (
            <Link className="wordmark" href="/" aria-label="franleplant home">
              <LogoIcon />
              <span>{brand.handle}</span>
            </Link>
          )}
          <nav aria-label="Main">
            <Link href="/ai-consulting" aria-current={pathname === "/ai-consulting" ? "page" : undefined}>AI consulting</Link>
            <Link href="/brand-facts" aria-current={pathname === "/brand-facts" ? "page" : undefined}>About</Link>
            <a href={brand.social.blog} aria-label="Writing on NoSleep Javascript" target="_blank" rel="noopener noreferrer">
              Writing <Arrow />
            </a>
            <a href={brand.magazine} aria-label="Berreta Futura magazine" target="_blank" rel="noopener noreferrer">
              Magazine <Arrow />
            </a>
            <a href={brand.games} aria-label="Games at Franleplant Arcade" target="_blank" rel="noopener noreferrer">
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

        <main id="main" tabIndex={-1} className={home ? "hero" : "profile"}>
          {children}
          {home && <Bonsai light={light} />}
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
    </div>
  );
}
