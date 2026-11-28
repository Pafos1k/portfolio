import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./experience.css";
import { BalloonHeading } from "./BalloonHeading";
import { ExperienceComputer } from "./ExperienceComputer";

gsap.registerPlugin(ScrollTrigger);
const roles = [
  { company: "MechaEagles", role: "Head Full-Stack Developer", start: "Sep 2025", end: "Present", logo: "mechaeagles-custom.png", description: "Co-founded and grew the software team from 0 to 6 developers. Lead full-stack platforms supporting 60+ members, including architecture, deployments, and cross-team technical integration." },
  { company: "StubHub", role: "Software Engineering Intern", start: "May 2025", end: "Aug 2025", logo: "stubhub-custom.png", description: "Developed REST APIs and SQL-backed microservices for distributed ticketing systems. Profiled SQL queries and resolved backend bottlenecks to improve data access and API performance." },
  { company: "Boston College", role: "Web Development Teaching Assistant", start: "Aug 2026", end: "Present", logo: "bc.ico", description: "Web Development Teaching Assistant at Boston College." },
  { company: "NYU Tandon", role: "Cybersecurity Research Fellow", start: "Jul 2023", end: "Sep 2023", logo: "nyu-custom.png", description: "Selected for a competitive cybersecurity engineering fellowship. Completed 100+ Python challenges covering algorithms, data structures, object-oriented programming, and secure programming." },
  { company: "TikTok", role: "Content Creator", start: "May 2022", end: "Present", logo: "tiktok-custom.png", description: "Built an educational content channel reaching 75K+ followers and 100M+ views, using data-driven content strategy and audience analytics." },
];


export function CareerExperience() {
  const root = useRef<HTMLElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);
  const active = hovered ?? expanded;
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(root.current!.querySelectorAll("[data-career-reveal]"), {
        y: 18, opacity: 0, duration: .7, stagger: .085, ease: "power2.out",
        scrollTrigger: { trigger: root.current, start: "top 80%", toggleActions: "play none none reverse" },
      });
    }, root);
    return () => media.revert();
  }, []);
  useEffect(() => {
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, [expanded]);
  return <section ref={root} id="experience" className="career-experience" aria-labelledby="career-heading">
    <BalloonHeading />
    <div className="career-body">
      <ExperienceComputer />
      <div className={`career-list${active !== null ? " has-active" : ""}`}>
        {roles.map((entry, i) => <article key={entry.company} className={`career-row${active === i ? " is-active" : ""}${expanded === i ? " is-expanded" : ""}`} data-career-reveal onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)} onFocus={() => setHovered(i)} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setHovered(null); }}>
          <button className="career-row-button" aria-expanded={expanded === i} aria-controls={`career-detail-${i}`} onClick={() => setExpanded(expanded === i ? null : i)}>
            <span className="career-logo"><img src={`/assets/experience/${entry.logo}`} alt="" /></span>
            <span className="career-role"><span className="career-company">{entry.company}</span><span>{entry.role}</span></span>
            <span className="career-date"><span>{entry.end}</span><span>{entry.start}</span></span>
          </button>
          <div className="career-detail" onTransitionEnd={event => { if (event.propertyName === "grid-template-rows") ScrollTrigger.refresh(); }} id={`career-detail-${i}`} aria-hidden={expanded !== i}><div><p>{entry.description}</p></div></div>
        </article>)}
      </div>
    </div>
  </section>;
}
