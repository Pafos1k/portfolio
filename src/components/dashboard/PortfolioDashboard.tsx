import { useEffect, useState } from "react";
import "./portfolio-dashboard.css";
import "./golden-glass.css";
import { TechStackPanel } from "./TechStackPanel";
import { MusicPanel } from "./MusicPanel";

const email = "mailto:hoilavladislav@gmail.com";
const linkedin = "https://www.linkedin.com/in/vladislav-hoila/";
const places = [
  { tab: "NOW", city: "Boston", region: "Massachusetts", zone: "America/New_York", lon: -71.06, lat: 42.36 },
  { tab: "BASED", city: "New York", region: "New York", zone: "America/New_York", lon: -74.01, lat: 40.71 },
  { tab: "FROM", city: "Hrodna", region: "Belarus", zone: "Europe/Minsk", lon: 23.83, lat: 53.68 },
];
function Icon({ name }: { name: string }) {
  const paths: Record<string, string> = {
    location: "M12 22s8-8 8-14a8 8 0 0 0-16 0c0 6 8 14 8 14ZM12 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
    sun: "M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0",
    email: "M3 5h18v14H3ZM3 5l9 8 9-8",
    resume: "M5 2h9l5 5v15H5ZM14 2v6h5M8 12h8M8 16h8",
    cap: "m1 8 11-5 11 5-11 5ZM5 10v7q7 5 14 0v-7M2 9v10",
    arrow: "M4 12h16m-6-6 6 6-6 6",
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name] || paths.arrow}/></svg>;
}
function dateAt(date: Date, zone: string) {
  return new Intl.DateTimeFormat("en-US", { timeZone: zone, weekday: "short", month: "short", day: "numeric" }).format(date);
}
function timeAt(date: Date, zone: string) {
  return new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit" }).format(date);
}
function LocationPanel({ now }: { now: Date }) {
  const [selected, setSelected] = useState(0);
  const place = places[selected];
  return <section className="dash-glass dash-location" aria-label="Locations and local time">
    <div className="dash-map-header"><div role="tablist" aria-label="Location">
      {places.map((p, i) => <button key={p.tab} id={`place-tab-${i}`} role="tab" aria-selected={i === selected} aria-controls="place-panel" tabIndex={i === selected ? 0 : -1} onClick={() => setSelected(i)} onKeyDown={e => { if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) { e.preventDefault(); const next = e.key === "Home" ? 0 : e.key === "End" ? 2 : (selected + (e.key === "ArrowRight" ? 1 : 2)) % 3; setSelected(next); document.getElementById(`place-tab-${next}`)?.focus(); } }}>{p.tab}</button>)}
    </div><span className="dash-available"><i/>Available</span></div>
    <div id="place-panel" role="tabpanel" aria-labelledby={`place-tab-${selected}`} className="dash-map-body">
      <div className="dash-time" key={place.city}><time dateTime={now.toISOString()}>{timeAt(now, place.zone)}</time><strong>{place.city}, {place.region}</strong><span>{dateAt(now, place.zone)}</span></div>
      <div className="dash-world"><img src="/assets/dashboard/world-dots.svg" alt="Dotted world map"/><span className="dash-map-marker" style={{ left: `${(place.lon + 180) / 3.6}%`, top: `${(80 - place.lat) / 1.6}%` }}/></div>
    </div>
  </section>;
}
export function PortfolioDashboard() {
  const [now, setNow] = useState(() => new Date());
  const [detailsOpen, setDetailsOpen] = useState(false);
  useEffect(() => { const timer = window.setInterval(() => setNow(new Date()), 1000 * 15); return () => clearInterval(timer); }, []);
  return <div className={`badge-information portfolio-dashboard${detailsOpen ? " dash-expanded" : ""}`}>
    <button className="dash-mobile-toggle dash-glass" aria-expanded={detailsOpen} onClick={() => setDetailsOpen(!detailsOpen)}>{detailsOpen ? "Close details" : "Explore details"}</button>
    <div className="dash-top-left"><span className="dash-glass dash-pill"><Icon name="location"/>Boston, MA</span><span className="dash-glass dash-pill"><Icon name="sun"/><time>{dateAt(now, "America/New_York")} · {timeAt(now, "America/New_York")}</time></span></div>
    <nav className="dash-socials" aria-label="Social profiles and contact">
      <a className="dash-glass" href="https://github.com/Pafos1k" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><img src="/assets/dashboard/github-black.svg" alt=""/></a>
      <a className="dash-glass dash-linkedin" href={linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M5.4 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM3.8 9h3.2v12H3.8ZM10 9h3.1v1.6c.8-1.3 1.9-2 3.5-2 3 0 3.9 1.9 3.9 5.1V21h-3.2v-6.5c0-1.8-.3-3-1.9-3-1.8 0-2.2 1.4-2.2 3V21H10Z"/></svg></a>
      <a className="dash-glass" href="/documents/Hoila_Uladzislau_Resume.pdf" target="_blank" rel="noopener noreferrer" aria-label="Résumé (PDF)"><Icon name="resume"/></a>
      <a className="dash-glass" href={email} aria-label="Email Vladislav"><Icon name="email"/></a>
    </nav>
    <div className="dash-left">
      <div className="badge-reveal-mask"><div className="badge-role-reveal"><p className="dash-eyebrow"><i/>CREATIVE PROBLEM SOLVER</p><h2>Building<br/>What's Next</h2></div></div>
      <div className="badge-reveal-mask"><div className="badge-statement-reveal"><p className="dash-description">I design and build full-stack experiences, turning complex problems into intuitive, meaningful products.</p></div></div>

    </div>
      <div className="badge-reveal-mask dash-education"><a className="dash-glass dash-college badge-college-reveal" href="https://www.bc.edu/" target="_blank" rel="noreferrer"><Icon name="cap"/><div><strong>Boston College</strong><span>B.S. Computer Science</span><span>B.A. Political Science</span></div><img className="dash-campus" src="/assets/dashboard/campus-sunset.png" alt="Gasson Hall at Boston College"/><span className="dash-diagonal">↗</span></a></div>
    <div className="dash-right badge-degree-reveal"><LocationPanel now={now}/><TechStackPanel /><MusicPanel /></div>
  </div>;
}
