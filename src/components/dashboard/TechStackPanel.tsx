const technologies = [
  ["Python", "/assets/tech-stack/python-color.svg"],
  ["Java", "/assets/tech-stack/java.svg"],
  ["TypeScript", "/assets/tech-stack/typescript-shield.svg"],
  ["C", "/assets/tech-stack/c-color.svg"],
  ["CSS", "/assets/tech-stack/css3.svg"],
  ["JavaScript", "/assets/tech-stack/javascript-shield.svg"],
  ["HTML", "/assets/tech-stack/html5.svg"],
  ["SQL", "/assets/tech-stack/sql-database.svg"],
];
export function TechStackPanel() {
  return <section className="dash-glass dash-tech" aria-labelledby="dash-tech-heading">
    <h3 id="dash-tech-heading">TECH STACK</h3>
    <ul>{technologies.map(([label, image]) => <li key={label}><span className="dash-tech-icon"><img src={image} alt="" width="29" height="29" loading="lazy"/></span><span>{label}</span></li>)}</ul>
  </section>;
}
