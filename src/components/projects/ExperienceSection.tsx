import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./contact.css";
import { CollabRibbon } from "./CollabRibbon";

gsap.registerPlugin(ScrollTrigger);

export function ExperienceSection() {
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({ scrollTrigger: {
        trigger: root.current, start: "top 90%", end: "top top", scrub: 0.35,
      } });
      timeline.fromTo(root.current!.querySelectorAll("[data-contact-reveal]"),
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 1, stagger: 0.18, ease: "power2.out" });
    }, root);
    return () => media.revert();
  }, []);
  return <section ref={root} id="collab" className="cloud-continuation experience-screen contact-finale" aria-labelledby="contact-heading">
    <div className="contact-night-background" aria-hidden="true" />
    <div className="contact-preserved-person" aria-hidden="true" />
    <span id="contact" className="contact-anchor" />
    <header className="contact-title">
      <div className="contact-heading-wrap" data-contact-reveal>
        <h2 id="contact-heading" aria-label="Let's Collab">
          {[..."Let's Collab"].map((letter, index, letters) => {
            const position = (index / (letters.length - 1)) * 2 - 1;
            return <span key={index} aria-hidden="true" className="contact-heading-letter"
              style={{ transform: `translateY(${position * position * .16}em) rotate(${position * 12}deg)` }}>{letter}</span>;
          })}
        </h2>
        <CollabRibbon />
      </div>
    </header>
  </section>;
}
