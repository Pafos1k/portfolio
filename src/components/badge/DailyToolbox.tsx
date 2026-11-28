import { useState } from "react";

const tools = [
  ["VS Code", "vscode", "Code"],
  ["React", "react", "React"],
  ["Notion", "notion", "Notes"],
  ["Spotify", "spotify", "Music"],
  ["Google Chrome", "chrome", "Browse"],
  ["GitHub", "github", "GitHub"],
  ["TypeScript", "typescript", "TypeScript"],
  ["More tools", "plus", "More"],
];
export function DailyToolbox() {
  const [hovered, setHovered] = useState<number | null>(null);
  const active = hovered;
  return (
    <section className="daily-toolbox" aria-label="Daily toolbox">
      <h3>DAILY TOOLBOX</h3>
      <div className="toolbox-row" onPointerLeave={() => setHovered(null)}>
        {tools.map(([name, icon, label], index) => (
          <button key={icon} type="button"
            className={`toolbox-item${active === index ? " is-active" : ""}`}
            aria-label={name}
            onPointerEnter={() => setHovered(index)} onFocus={() => setHovered(index)}
            onBlur={() => setHovered(null)}>
            <span className="toolbox-icon">{icon === "plus" ? <svg className="toolbox-plus" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 5v22M5 16h22" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg> : <img src={`/assets/toolbox/${icon}.svg`} width="30" height="30" alt="" draggable={false}/>}</span>
            <span className="toolbox-label" aria-hidden="true"><span className="toolbox-active-dot"/>{label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
