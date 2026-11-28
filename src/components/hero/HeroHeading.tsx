import { CareerExperience } from "../experience/CareerExperience";
import { ProjectsIntro } from "../projects/ProjectsIntro";
import { ProjectPromo } from "../projects/ProjectPromo";
import "../projects/projects.css";
import { ExperienceSection } from "../projects/ExperienceSection";
import { projects } from "../projects/projectData";
import { FloatingBadge } from "../badge/FloatingBadge";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { GoldAction } from "./GoldAction";
import { ScrollTrigger } from "gsap/ScrollTrigger";

function navigateSection(event: MouseEvent<HTMLElement>) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!link || link.target === '_blank') return;
  const id = link.hash.slice(1) || 'home';
  const target = document.getElementById(id);
  if (!target) return;
  event.preventDefault();
  ScrollTrigger.refresh();
  const badgeStart = id === 'about' ? ScrollTrigger.getById('portfolio-badge')?.start : undefined;
  const top = badgeStart !== undefined ? badgeStart + 1 : target.getBoundingClientRect().top + scrollY;
  history.replaceState(null, '', `#${id}`);
  scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
}

function HeroNavigation({ night, onToggleNight }: { night: boolean; onToggleNight: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="cinema-nav">
      <a className="cinema-logo" href="#home" aria-label="Vlad home">
        <img className="pastel-signature" src="/assets/vlad-clean-signature.png" alt="Vlad Hoila signature" />
      </a>
      <button
        className="hero-theme-toggle"
        type="button"
        aria-label={night ? "Switch to light background" : "Switch to dark background"}
        aria-pressed={night}
        onClick={onToggleNight}
      >
        <span className="hero-theme-toggle-track" aria-hidden="true">
          <span className="hero-theme-toggle-thumb">{night ? "☾" : "☀"}</span>
        </span>
      </button>
      <button
        className="cinema-menu"
        type="button"
        aria-expanded={open}
        aria-controls="cinema-nav-links"
        onClick={() => setOpen(!open)}
      >
        {open ? "Close" : "Menu"}
      </button>
      <nav
        id="cinema-nav-links"
        className={open ? "is-open" : ""}
        aria-label="Main navigation"
        onClick={() => setOpen(false)}
        onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}
      >
        <a href="#home" aria-current="page">
          <span className="nav-label">HOME</span>
        </a>
        <a href="#about"><span className="nav-label">ABOUT</span></a>
        <a href="#projects"><span className="nav-label">PROJECTS</span></a>
        <a href="#experience"><span className="nav-label">EXPERIENCE</span></a>
        <a href="#collab"><span className="nav-label">CONTACT</span></a>
      </nav>
    </header>
  );
}

export function HeroHeading() {
  const transition = useRef<HTMLDivElement>(null);
  const [night, setNight] = useState(() => {
    try { return localStorage.getItem('portfolio-theme') === 'dark'; }
    catch { return false; }
  });
  useEffect(() => {
    try { localStorage.setItem('portfolio-theme', night ? 'dark' : 'pink'); }
    catch { /* Keep the toggle usable when browser storage is unavailable. */ }
  }, [night]);

  return (
    <main className={`portfolio-with-projects${night ? " theme-night" : ""}`} onClick={navigateSection}>
          <div id="home" className={`cinematic-hero pastel-hero${night ? " is-night" : ""}`}>
            <div className="pastel-artwork">
              <img className="hero-original-scene" src="/assets/pastel-artwork-clean.png" width={1672} height={941} alt="Vlad Hoila, software engineer and full stack developer, with a digital silhouette and technology ribbon in the mountains" fetchPriority="high" />
              <div className="hero-night-scene" aria-hidden="true">
                <img src="/assets/hero-night-refined.png" width={1672} height={941} alt="" />
                <img className="hero-original-portrait" src="/assets/pastel-artwork-clean.png" width={1672} height={941} alt="" />
              </div>
            </div>
            <HeroNavigation night={night} onToggleNight={() => setNight((value) => !value)} />
            <div className="cinema-copy">
              <p className="cinema-eyebrow">HI, I’M VLAD</p>
              <h1>
                Full Stack
                <br />
                Developer
              </h1>
              <p className="cinema-description">
                I enjoy building meaningful software, solving challenging problems, and bringing new ideas to life.
              </p>
              <div className="cinema-actions">
                <GoldAction placement="cinema-primary" href="#projects">View My Work</GoldAction>
                <a href="https://github.com/Pafos1k" className="hero-github" target="_blank" rel="noopener noreferrer">
                  <img src="/assets/dashboard/github-white.svg" alt="" /> GitHub
                </a>
              </div>
            </div>
              <button
                type="button"
                className="cinema-scroll"
                onClick={() =>
                  transition.current?.scrollIntoView({
                    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
                    block: "start",
                  })
                }
              >
                <span className="explore-label">SCROLL TO EXPLORE</span>
                <span className="hero-scroll-mouse" aria-hidden="true"><i /></span><span className="hero-scroll-chevron" aria-hidden="true" />
              </button>
          </div>
          <div className="portfolio-cloud-scene">
            <div className="portfolio-cloud-paint" aria-hidden="true" />
            <div className="night-cloud-boundary" aria-hidden="true"><div className="night-cloud-pinned" /></div>
            <div className="portfolio-cloud-content">
            <div id="about" ref={transition} className="cloud-bridge"><FloatingBadge /></div>
          <div id="projects" className="projects-cloud-scene projects-showcase" aria-labelledby="projects-intro-heading">
            <ProjectsIntro />
            <ProjectPromo projects={projects} />
          </div>
            <CareerExperience />
            </div>
          </div>
          <ExperienceSection />
    </main>
  );
}
