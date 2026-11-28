import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { gsap } from 'gsap';
import type { PortfolioProject } from './ProjectsSection';
import './project-promo.css';

// Reference: Hana Auto-layout cards. Its four base Y/Z angles are retained;
// DOM cards keep real project text, links and screenshots accessible.
const angles = [[10, -5], [-8, 6], [8, -4], [10, 6]];
const captions: Record<string, string> = {
  eagleride: 'Campus rideshare platform',
  mechaflow: 'Team operations dashboard',
  mechaeagles: 'Official team website',
  meetra: 'Team coordination platform',
};
const details: Record<string, string[]> = {
  eagleride: ['Ride matching', 'Cost sharing', 'Reliability scoring'],
  mechaflow: ['Team coordination', 'Progress tracking', 'Google Sheets integration'],
  mechaeagles: ['Team & engineering showcase', 'Sponsors', 'Software team'],
  meetra: ['QR meeting access', 'Attendance tracking', 'Personal Mission Hub'],
};
const featurePaths = [
  'M4 19V11h4v8M10 19V7h4v12M16 19V3h4v16M2 21h20',
  'M12 3l8 4v6c0 4-8 8-8 8s-8-4-8-8V7l8-4z M8 12l3 3 5-6',
  'M12 3L2 8l10 5 10-5-10-5z M2 12l10 5 10-5 M2 16l10 5 10-5',
];
export function ProjectPromo({ projects }: { projects: readonly PortfolioProject[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState<string | null>(null);
  useEffect(() => {
    const host = root.current!;
    const cards = Array.from(host.querySelectorAll<HTMLElement>('.project-float'));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const context = gsap.context(() => {}, host);
    let lastX = NaN, lastY = NaN;
    const move = (event: PointerEvent) => {
      if (reduced.matches || event.pointerType === 'touch' || (event.clientX === lastX && event.clientY === lastY)) return;
      lastX = event.clientX; lastY = event.clientY;
      const bounds = host.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
      const y = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
      context.add(() => cards.forEach((card, i) => gsap.to(card, { x: x * (12 + i * 3), y: y * (10 + i * 2), duration: .55, ease: 'power2.out', overwrite: true })));
    };
    const reset = () => context.add(() => gsap.to(cards, { x: 0, y: 0, duration: reduced.matches ? 0 : .4, overwrite: true }));
    host.addEventListener('pointermove', move, {passive:true});
    host.addEventListener('pointerleave', reset);
    reduced.addEventListener('change', reset);
    return () => { host.removeEventListener('pointermove',move);host.removeEventListener('pointerleave',reset);reduced.removeEventListener('change',reset);context.revert(); };
  }, []);
  return <div ref={root} className="project-promo" aria-label="Projects">
    <div className="project-card-row">
      {projects.map((project, index) => <div className="project-float" key={project.slug}>
        <article className="project-tilt" data-flipped={flipped === project.slug} style={{'--card-y':`${angles[index][0]}deg`, '--card-z':`${angles[index][1]}deg`} as CSSProperties}>
          <a className="project-card-link" href={project.href} target={project.href ? '_blank' : undefined} rel={project.href ? 'noreferrer' : undefined} tabIndex={0} aria-label={project.href ? `Open ${project.title}` : `${project.title} — website link not available`}>
            <div className="project-flip">
              <div className="project-face project-front">
                <div className={`project-showcase-art project-showcase-art--${project.slug}`}>
                  {project.slug === 'eagleride' ?
                    <img className="project-cinematic-preview" src="/assets/projects/eagleride-sunset-1000x1200.png" alt="EagleRide laptop and mobile map at sunset in the mountains" loading="lazy" width="1000" height="1200" />
                    : project.slug === 'mechaeagles' ?
                    <img className="project-cinematic-preview" src="/assets/projects/mechaeagles-autumn-showcase.png" alt="MechaEagles Sponsors website on a laptop and phone beside an autumn lake" loading="lazy" width="1145" height="1374" />
                    : project.slug === 'mechaflow' ?
                    <img className="project-cinematic-preview" src="/assets/projects/mechaflow-lakeside-showcase.png" alt="MechaFlow laptop and phone at a lakeside sunset workspace" loading="lazy" width="1145" height="1374" />
                    : project.slug === 'meetra' ?
                    <img className="project-cinematic-preview" src="/assets/projects/meetra-winter-showcase.png" alt="Meetra meeting dashboard and mobile access screen in a winter laptop and phone showcase" loading="lazy" width="1145" height="1374" />
                    : <div className="project-laptop">
                        <div className="project-laptop-screen"><img src={project.preview} alt={project.previewAlt} loading="lazy" /></div>
                        <div className="project-laptop-base" />
                      </div>}
                </div>
                <div className="project-front-caption">
                  <h3>{project.title}</h3>
                  <p>{captions[project.slug]}</p>
                </div>
              </div>
              <div className="project-face project-back">
                
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <ul className="project-features">{details[project.slug]?.map((feature, i) => <li key={feature}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={featurePaths[i]} /></svg><span>{feature}</span></li>)}</ul>
                {project.technologies.length > 0 && <div className="project-card-stack">{project.technologies.map(tech => <span key={tech}>{tech}</span>)}</div>}
              </div>
            </div>
          </a>
          <button className="project-details-toggle" type="button" aria-label={`${flipped === project.slug ? 'Show preview for' : 'Show details for'} ${project.title}`} aria-pressed={flipped === project.slug} onClick={() => setFlipped(flipped === project.slug ? null : project.slug)}><span aria-hidden="true">{flipped === project.slug ? '↶' : 'ⓘ'}</span></button>
        </article>
      </div>)}
    </div>
  </div>;
}
