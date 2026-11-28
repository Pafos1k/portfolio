import { useEffect, useRef, type CSSProperties } from "react";
import { createLeporello } from "./leporello-engine.js";
import "./leporello-original.css";
import "./projects.css";
import "./projects-glass.css";

export interface PortfolioProject {
  slug: string;
  title: string;
  description: string;
  technologies: readonly string[];
  preview?: string;
  mobilePreview?: string;
  mobileSecondPreview?: string;
  mobilePreviewAlt?: string;
  previewAlt: string;
  href?: string;
}

// Original function V's panel/book structure, with portfolio content supplied by React.
const material = {
  "--canvas": "#E2E4E7", "--canvas-lit": "#EEEFF1", "--paper": "#F9FAFB",
  "--stock": "#232427", "--board": "#1B1C1F", "--ink": "#1E2024",
  "--ink-soft": "#5B5F67", "--ink-table": "#52565E", "--ink-rev": "#F2F3F5",
  "--ink-rev-soft": "#A7ABB2", "--plate-light": "#ECEEF1", "--plate-dark": "#151619",
  "--sc": "35,42,51", "--hi": "255,255,255",
  "--font": '"Familjen Grotesk", "Helvetica Neue", Helvetica, Arial, sans-serif',
  "--pw": "440px", "--ph": "600px", "--dw": "440px", "--dh": "600px",
  "--k": "1", "--bt": "32px", "--vh": "100vh",
} as CSSProperties;

export function ProjectsSection({ projects }: { projects: readonly PortfolioProject[] }) {
  const root = useRef<HTMLDivElement>(null);
  const engine = useRef<ReturnType<typeof createLeporello>>();
  useEffect(() => {
    const element = root.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const start = () => {
      if (engine.current) return;
      engine.current = createLeporello(element, {
        flat: motion.matches, canvas: false, flowThrough: true, sceneScroll: true,
        email: "hoilavladislav@gmail.com", timezone: "America/New_York", vcard: "",
        works: projects,
        hints: { unfold: "SCROLL TO UNFOLD", close: "Keep scrolling to close the book", back: "", backTouch: "" },
        labels: { selected: "", back: "Back cover", copyHint: "Click the address to copy it", copied: "Copied. Paste it into your mail.", tapHint: "Tap the address to write" },
        colors: { table: "#E2E4E7", paper: "#F9FAFB", stock: "#232427" },
      });
    };
    // Initialize before the stage enters so its folded pose arrives in normal flow.
    const updateBoundary = () => {
      const entered = motion.matches || element.getBoundingClientRect().top < window.innerHeight;
      element.classList.toggle("lp-scene-waiting", !entered);
      if (entered) start();
    };
    const observer = new IntersectionObserver(updateBoundary, { threshold: [0, 1] });
    observer.observe(element);
    window.addEventListener("scroll", updateBoundary, { passive: true });
    window.addEventListener("resize", updateBoundary);
    const change = () => { engine.current?.destroy(); engine.current = undefined; updateBoundary(); };
    motion.addEventListener("change", change);
    updateBoundary();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateBoundary);
      window.removeEventListener("resize", updateBoundary);
      motion.removeEventListener("change", change);
      engine.current?.destroy(); engine.current = undefined;
    };
  }, [projects]);

  return <div id="projects" className="lp lp-scene-waiting" ref={root} style={{ ...material, "--project-panels": projects.length * 2 + 2 } as CSSProperties} aria-label="Projects">
    <section className="lp-strip" aria-label="Selected work">
      <div className="lp-stage">
        <div className="lp-presentation">
        <canvas className="lp-fx" aria-hidden="true" />
        <div className="lp-track">
          <div className="lp-panel lp-cover" data-i="0" data-kind="cover">
            <div className="lp-pg">
              <h1>Vladislav<br />Hoila</h1>
              <p className="lp-role">Full Stack Developer</p>
              <div className="lp-foot">
                <p className="lp-lede">I’m a Computer Science and Political Science student at Boston College. I love building useful software, solving real problems, and turning ideas into working products that make everyday life a little better.</p>
                <p className="lp-city">New York City</p>
              </div>
            </div><i className="lp-shade" />
          </div>
          {projects.flatMap((project, projectIndex) => (["desktop", "mobile"] as const).map((device, side) => {
            const preview = device === "desktop" ? project.preview : project.mobilePreview;
            const alt = device === "desktop" ? project.previewAlt : project.mobilePreviewAlt;
            const Panel = project.href ? "a" : "div";
            return <Panel key={`${project.slug}-${device}`} className={`lp-panel lp-work${projectIndex % 2 ? " lp-dark" : ""}`} data-i={projectIndex * 2 + side + 1} data-kind="work" data-project={project.slug} data-device={device} href={project.href} tabIndex={0} aria-label={`${project.title} — ${device === "desktop" ? "Desktop / PC" : "Mobile / phone"}`}>
              <div className="lp-pg">
                <div className={`lp-plate lp-preview-${device}`}>
                  {preview ? device === "mobile" ? <div className="lp-phones">
                    {[0, 1].map(phone => <div className="lp-phone" key={phone}>
                      <img src={phone ? project.mobileSecondPreview || preview : preview} alt={`${alt || project.title} mobile view ${phone + 1}`} draggable={false} loading="eager" />
                      <span className="lp-phone-camera" aria-hidden="true" />
                    </div>)}
                  </div> : <div className="lp-desktop-frame"><div className="lp-browser-bar" aria-hidden="true"><i /><i /><i /></div><img src={preview} alt={alt || `${project.title} desktop preview`} draggable={false} loading="eager" /></div> : <div className="lp-preview-pending"><span>{device === "desktop" ? "Desktop / PC" : "Mobile / phone"}</span><span>Preview coming soon</span></div>}
                </div>
                <div className="lp-cap"><h3>{project.title}</h3><p>{project.description}</p><div className="lp-meta"><span>{device === "desktop" ? "Desktop / PC" : "Mobile / phone"}</span><span>{project.technologies.join(" · ")}</span></div></div>
              </div><i className="lp-shade" />
            </Panel>;
          }))}
          <div className="lp-panel lp-notes" data-i={projects.length * 2 + 1} data-kind="notes">
            <div className="lp-pg">
              <div className="lp-head"><h2>Notes</h2><span>Behind the work</span></div>
              <ul className="lp-nlist">
                <li>
                  <div className="lp-nmeta"><span>01</span><span>What I enjoy</span></div>
                  <p>Building software that makes complicated tasks feel simple. I enjoy working across the stack, from the first idea to the details that make a product useful.</p>
                </li>
                <li>
                  <div className="lp-nmeta"><span>02</span><span>Education</span></div>
                  <h4>Boston College</h4>
                  <p>B.S. Computer Science · B.A. Political Science</p>
                </li>
                <li>
                  <div className="lp-nmeta"><span>03</span><span>What I'm exploring</span></div>
                  <p>Full-stack development, thoughtful product design, and practical applications of AI. I'm always experimenting with new ideas and turning the useful ones into projects.</p>
                </li>
              </ul>
            </div><i className="lp-shade" />
          </div>
        </div>
        <div className="lp-book" hidden>
          <div className="lp-face lp-back"><div className="lp-bpg">
            <div className="lp-bc-top"><b>THE NEXT CHAPTER</b></div>
            <h2 className="lp-closing-title">Beyond the projects.<br />The experience behind them.</h2>
            <p className="lp-bc-line">A look at the teams, responsibilities, and experiences that shaped how I build.</p>
          </div></div>
          <div className="lp-face lp-front" aria-hidden="true"><div className="lp-bpg"><span className="lp-fname">Vladislav Hoila</span><span className="lp-fcity">Boston, MA</span></div></div>
          <i className="lp-side lp-edge-l" /><i className="lp-side lp-edge-r" /><i className="lp-side lp-edge-t" /><i className="lp-side lp-edge-b" />
          <canvas className="lp-bfx" aria-hidden="true" />
        </div>
        <div className="lp-furn"><div className="cinema-scroll lp-scroll-cue"><span className="explore-label lp-hint" aria-live="polite" /><span className="explore-arrow" aria-hidden="true"><svg viewBox="0 0 28 44" width="28" height="44" fill="none"><path d="M14 2v36M5 29l9 9 9-9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" /></svg></span></div><span className="lp-right" /></div>
        </div>
      </div>
    </section>
  </div>;
}
