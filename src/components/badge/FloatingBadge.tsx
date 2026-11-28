import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./floating-badge.css";
import { PortfolioDashboard } from "../dashboard/PortfolioDashboard";
import { DailyToolbox } from "./DailyToolbox";
import type { BadgePhysics } from "./badgePhysics";
gsap.registerPlugin(ScrollTrigger);

export function FloatingBadge() {
  const stage = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = stage.current;
    const section = node?.parentElement;
    if (!node || !section) return;
    const rig = node.querySelector<HTMLElement>(".badge-scroll-rig")!;
    const entry = node.querySelector<HTMLElement>(".badge-entry-motion")!;
    const body = node.querySelector<HTMLElement>(".badge-physical")!;
    const card = node.querySelector<HTMLElement>(".badge-card")!;
    const paths = node.querySelectorAll<SVGPathElement>(".badge-strap path");
    const media = gsap.matchMedia();
    media.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        mobile: "(max-width: 900px)",
        reduced: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const reduced = Boolean(context.conditions?.reduced);
        const mobile = Boolean(context.conditions?.mobile);
        const mobileTriggers: ScrollTrigger[] = [];
        let active = false,
          pointer = -1,
          disposed = false;
        let physics: BadgePhysics | undefined;
        let badgeInView = true;
        let cordPoints: { x: number; y: number }[] = [];
        const draw = () => {
          const strap = node.querySelector<SVGElement>(".badge-strap")!;
          strap.style.opacity = String(
            Number(gsap.getProperty(entry, "opacity")) *
              Number(gsap.getProperty(rig, "opacity")),
          );
          const bounds = node.getBoundingClientRect();
          const ring = node
            .querySelector<HTMLElement>(".badge-cord-anchor")!
            .getBoundingClientRect();
          const end = {
            x: ring.left - bounds.left,
            y: ring.top - bounds.top,
          };
          strap.style.visibility =
            Number(strap.style.opacity) > 0 && end.y > 0 ? "visible" : "hidden";
          const anchor = { x: node.clientWidth / 2, y: -35 };
          const restLength =
            (mobile ? 300 : node.clientHeight / 2) - card.offsetHeight / 2 - 70 + 35;
          const taut =
            Math.hypot(end.x - anchor.x, end.y - anchor.y) >= restLength;
          const last = cordPoints.at(-1);
          const points =
            taut || !last
              ? [anchor, end]
              : cordPoints.map((point, index) => ({
                  x:
                    point.x +
                    ((end.x - last.x) * index) / (cordPoints.length - 1),
                  y:
                    point.y +
                    ((end.y - last.y) * index) / (cordPoints.length - 1),
                }));
          // Smooth the actual rope joints, rather than drawing a curve from velocity guesses.
          let d = `M ${points[0].x} ${points[0].y}`;
          for (let i = 0; i < points.length - 1; i++) {
            const a = points[Math.max(0, i - 1)],
              b = points[i],
              c = points[i + 1],
              e = points[Math.min(points.length - 1, i + 2)];
            d += ` C ${b.x + (c.x - a.x) / 6} ${b.y + (c.y - a.y) / 6}, ${c.x - (e.x - b.x) / 6} ${c.y - (e.y - b.y) / 6}, ${c.x} ${c.y}`;
          }
          paths.forEach((path) => path.setAttribute("d", d));
        };
        const reset = () => {
          const captured = pointer;
          pointer = -1;
          card.dataset.dragging = "false";
          physics?.release();
          if (captured >= 0 && card.hasPointerCapture(captured))
            card.releasePointerCapture(captured);
        };
        const setActive = (value: boolean) => {
          active = Boolean(value);
          node.dataset.active = String(active);
          node.setAttribute("aria-hidden", String(!active));
          card.tabIndex = active ? 0 : -1;
          if (!active) reset();
          physics?.setActive(active && badgeInView && !document.hidden);
          draw();
        };
        // Load the physics engine independently of the hero's initial rendering.
        if (!reduced)
          void import("./badgePhysics")
            .then(async ({ createBadgePhysics }) => {
              if (disposed) return;
              const instance = await createBadgePhysics(
                node,
                body,
                card,
                (points) => {
                  cordPoints = points;
                  draw();
                },
                mobile ? 600 : undefined,
              );
              if (disposed) {
                instance.dispose();
                return;
              }
              physics = instance;
              physics.setActive(active && badgeInView && !document.hidden);
            })
            .catch((error) =>
              console.error("Badge physics failed to initialize", error),
            );
        gsap.set(rig, { xPercent: -50, yPercent: -50 });
        const selectors = [
          ".badge-role-reveal",
          ".badge-college-reveal",
          ".dash-right > .dash-glass",
          ".badge-statement-reveal",
        ];
        const reveals = selectors.map((selector) =>
          node.querySelectorAll<HTMLElement>(selector),
        );
        const topControls = node.querySelectorAll<HTMLElement>(".dash-top-left > *, .dash-socials > *, .dash-mobile-toggle");
        let revealTimeline: gsap.core.Timeline | undefined;
        let entranceTimeline: gsap.core.Timeline | undefined;
        let scrollDriver: gsap.core.Tween | undefined;
        let exitTween: gsap.core.Tween | undefined;
        let trigger: ScrollTrigger;
        if (mobile) {
          // Natural document flow on touch layouts: no pinned details overlay.
          // Only the badge's entrance uses a clock; cards follow their own bounds.
          const toolbox = node.querySelector<HTMLElement>(".daily-toolbox")!;
          const contents = [...topControls, ...reveals.flatMap(items => [...items]), toolbox];
          gsap.set(rig, { autoAlpha: 1, y: 0 });
          gsap.set(node.querySelector(".badge-information"), { y: 0 });
          const drop = gsap.timeline({ paused: true });
          entranceTimeline = drop;
          drop.fromTo(entry, { autoAlpha: 0, y: -480, rotation: -5 },
            { autoAlpha: 1, y: 0, rotation: 0, duration: reduced ? 0 : .78, ease: "bounce.out", onUpdate: draw });
          const enter = () => { setActive(true); drop.play(); };
          trigger = ScrollTrigger.create({
            id: "portfolio-badge", trigger: section, start: "top 70%", end: "bottom top",
            onEnter: enter, onEnterBack: () => { setActive(true); drop.progress(1).pause(); },
            onLeave: () => setActive(false),
            onLeaveBack: () => { setActive(false); drop.reverse(); },
            onRefresh: self => {
              setActive(self.isActive);
              drop.progress(self.progress > 0 ? 1 : 0).pause();
            },
          });
          setActive(trigger.isActive);
          drop.progress(trigger.progress > 0 ? 1 : 0).pause();
          for (const item of contents) {
            if (reduced) { gsap.set(item, { autoAlpha: 1, y: 0, yPercent: 0 }); continue; }
            const reveal = gsap.fromTo(item, { autoAlpha: 0, y: 20, yPercent: 0 }, {
              autoAlpha: 1, y: 0, duration: .55, ease: "power2.out", paused: true,
            });
            mobileTriggers.push(ScrollTrigger.create({
              trigger: item, start: "top 94%", end: "top 68%", animation: reveal, scrub: .2,
            }));
          }
        } else if (reduced) {
          gsap.set(rig, { autoAlpha: 1, y: 0 });
          gsap.set(entry, { autoAlpha: 1, y: 0 });
          gsap.set(topControls, { autoAlpha: 1 });
          reveals.forEach((items) =>
            gsap.set(items, { yPercent: 0, autoAlpha: 1 }),
          );
          trigger = ScrollTrigger.create({
            trigger: section,
            start: "top top",
            end: "bottom top",
            onToggle: (self) => setActive(self.isActive),
          });
        } else {
          reveals.forEach((items, index) =>
            gsap.set(items, index === 2
              ? { y: 24, autoAlpha: 0 }
              : { yPercent: 115, autoAlpha: 0 }),
          );
          gsap.set(topControls, { autoAlpha: 0 });
          // CSS transform transitions must not lag behind this scroll-owned transform.
          gsap.set(reveals[1], { transitionProperty: "background,box-shadow" });
          const toolbox = node.querySelector<HTMLElement>(".daily-toolbox")!;
          gsap.set(rig, { autoAlpha: 1, y: 0 });
          gsap.set(node.querySelector(".badge-information"), { y: 0 });
          gsap.set(toolbox, { autoAlpha: 0, y: 14 });
          const tl = gsap.timeline({ paused: true, onUpdate: draw });
          revealTimeline = tl;
          // Entry has its own clock and owns only the entry wrapper. The scroll
          // timeline still owns the rig exit, cards and toolbox at their old offsets.
          let phase: "hidden" | "entering" | "shown" | "exiting" = "hidden";
          let initializing = true;
          let refreshing = false;
          const scrollState = { progress: 0 };
          const renderContent = () => {
            tl.totalProgress(phase === "shown" ? scrollState.progress : 0).pause();
          };
          const drop = gsap.timeline({ paused: true, onUpdate: draw,
            onComplete: () => { phase = "shown"; renderContent(); },
            onReverseComplete: () => { phase = "hidden"; setActive(false); },
          });
          entranceTimeline = drop;
          drop.fromTo(entry, {
            autoAlpha: 1, y: () => -innerHeight * 0.5 - card.offsetHeight, rotation: -5,
          }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.78, ease: "bounce.out" });
          const showRestored = () => {
            exitTween?.kill();
            exitTween = undefined;
            phase = "shown";
            drop.pause().progress(1, true);
            setActive(true);
            renderContent();
          };
          const settled = 0.78;
          tl.to(toolbox, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" }, settled + 0.18);
          tl.to(topControls, { autoAlpha: 1, duration: 0.65, ease: "power2.out" }, settled + 0.43);
          reveals.forEach((items, index) =>
            tl.to(items, {
              yPercent: 0, y: 0, autoAlpha: 1,
              duration: index === 2 ? 0.45 : 0.65,
              ease: "power2.out",
              stagger: index === 2 ? 0.1 : 0.08,
            }, settled + 0.43 + index).to({}, { duration: 0.35 }),
          );
          tl.to({}, { duration: 1 }).to([rig, toolbox], {
            y: () => -innerHeight * 0.8, autoAlpha: 0,
            duration: 1, ease: "power2.inOut",
          });
          // Leave the glass ancestor opaque to preserve its backdrop rendering.
          tl.to(node.querySelector(".badge-information"), {
            y: () => -innerHeight * 0.8,
            duration: 1, ease: "power2.inOut",
          }, "<");
          // A progress proxy keeps the existing scrubbed timeline independent
          // of the time-based entrance, without two controllers writing entry.
          scrollDriver = gsap.fromTo(scrollState, { progress: 0 }, {
            progress: 1, duration: 1, ease: "none", paused: true, onUpdate: renderContent,
          });
          trigger = ScrollTrigger.create({
            id: "portfolio-badge", trigger: section, start: "top top",
            end: () => `+=${innerHeight * 3.6}`,
            pin: true, pinSpacing: true, animation: scrollDriver, scrub: true,
            invalidateOnRefresh: true,
            onEnter: () => {
              if (initializing || refreshing) { showRestored(); return; }
              const interruptedExit = Boolean(exitTween);
              exitTween?.kill();
              exitTween = undefined;
              phase = "entering";
              setActive(true);
              renderContent();
              if (interruptedExit) drop.invalidate().restart();
              else drop.play();
            },
            onEnterBack: self => {
              scrollState.progress = self.progress;
              showRestored();
            },
            onLeave: () => {
              phase = "shown";
              drop.pause().progress(1, true);
              setActive(false);
            },
            onLeaveBack: () => {
              phase = "exiting";
              setActive(false);
              renderContent();
              drop.pause();
              exitTween?.kill();
              exitTween = gsap.to(entry, {
                y: -innerHeight * .5 - card.offsetHeight,
                rotation: -5, autoAlpha: 0, duration: .35, ease: "power2.in",
                onUpdate: draw,
                onComplete: () => {
                  phase = "hidden";
                  drop.pause().progress(0, true);
                  exitTween = undefined;
                },
              });
            },
            onRefreshInit: () => { refreshing = true; },
            onRefresh: self => {
              scrollState.progress = self.progress;
              if (self.isActive && phase !== "entering") showRestored();
              else if (!self.isActive) {
                exitTween?.kill();
                exitTween = undefined;
                phase = self.progress === 1 ? "shown" : "hidden";
                drop.pause().progress(self.progress === 1 ? 1 : 0, true);
                setActive(false);
              }
              renderContent();
              refreshing = false;
            },
          });
          scrollState.progress = trigger.progress;
          if (trigger.isActive) showRestored();
          else setActive(false);
          // Native history restoration happens during initial layout/load. It
          // seeks the completed badge instead of looking like a new arrival.
          void document.fonts.ready.then(() => {
            requestAnimationFrame(() => requestAnimationFrame(() => {
              if (!disposed) initializing = false;
            }));
          });
        }
        // Fonts and browser history restoration can settle after the layout
        // effect. Remeasure the same trigger, without resetting its timeline.
        const refreshLayout = () => {
          if (disposed) return;
          ScrollTrigger.refresh();
          ScrollTrigger.update();
        };
        void document.fonts.ready.then(refreshLayout);
        window.addEventListener("pageshow", refreshLayout);

        const coordinates = (event: PointerEvent) => {
          const r = rig.getBoundingClientRect();
          return {
            x: event.clientX - r.left - r.width / 2,
            y: event.clientY - r.top - r.height / 2,
          };
        };
        const down = (event: PointerEvent) => {
          if (
            (event.target instanceof Element &&
              Boolean(event.target.closest("a"))) ||
            !active ||
            reduced ||
            !physics ||
            pointer >= 0 ||
            (event.pointerType === "mouse" && event.button !== 0)
          )
            return;
          event.preventDefault();
          pointer = event.pointerId;
          const p = coordinates(event);
          physics.grab(p.x, p.y);
          card.setPointerCapture(pointer);
          card.dataset.dragging = "true";
        };
        const move = (event: PointerEvent) => {
          if (event.pointerId !== pointer) return;
          const p = coordinates(event);
          physics?.move(p.x, p.y);
        };
        const up = () => reset();
        const key = (event: KeyboardEvent) => {
          const direction =
            event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
          if (active && !reduced && direction) {
            event.preventDefault();
            physics?.nudge(direction);
          }
        };
        const visibility = () => {
          if (document.hidden) reset();
          physics?.setActive(active && badgeInView && !document.hidden);
        };
        const resize = new ResizeObserver(() => {
          physics?.resize();
          draw();
        });
        resize.observe(node);
        // Keep the document-flow mobile cards accessible without simulating an
        // offscreen badge for the rest of the About scroll.
        const badgeObserver = mobile ? new IntersectionObserver(([record]) => {
          badgeInView = record.isIntersecting;
          physics?.setActive(active && badgeInView && !document.hidden);
        }) : undefined;
        badgeObserver?.observe(rig);
        card.addEventListener("pointerdown", down);
        card.addEventListener("pointermove", move);
        card.addEventListener("pointerup", up);
        card.addEventListener("pointercancel", up);
        card.addEventListener("lostpointercapture", up);
        card.addEventListener("keydown", key);
        document.addEventListener("visibilitychange", visibility);
        draw();
        return () => {
          disposed = true;
          active = false;
          reset();
          physics?.dispose();
          body.style.removeProperty("transform");
          resize.disconnect();
          badgeObserver?.disconnect();
          trigger.kill();
          mobileTriggers.forEach(item => item.kill());
          revealTimeline?.kill();
          entranceTimeline?.kill();
          scrollDriver?.kill();
          exitTween?.kill();
          window.removeEventListener("pageshow", refreshLayout);
          card.removeEventListener("pointerdown", down);
          card.removeEventListener("pointermove", move);
          card.removeEventListener("pointerup", up);
          card.removeEventListener("pointercancel", up);
          card.removeEventListener("lostpointercapture", up);
          card.removeEventListener("keydown", key);
          document.removeEventListener("visibilitychange", visibility);
        };
      },
    );
    return () => media.revert();
  }, []);
  return (
    <div
      ref={stage}
      className="interactive-badge-scene"
      data-active="false"
      aria-hidden="true"
    >
      <PortfolioDashboard />
      <DailyToolbox />
      <svg
        className="badge-strap"
        width="100%"
        height="100%"
        aria-hidden="true"
      >
        <path className="badge-strap-edge" />
        <path className="badge-strap-fabric" />
      </svg>
      <div className="badge-scroll-rig">
        <div className="badge-entry-motion">
          <div className="badge-physical">
            <span className="badge-cord-anchor" aria-hidden="true" />
            <div className="badge-metal-ring" aria-hidden="true" />
            <div className="badge-connector" aria-hidden="true" />
            <article
              className="badge-card"
              tabIndex={0}
              aria-label="Vladislav Hoila. Draggable identification badge. Use left and right arrow keys to move it."
            >
              <div className="badge-card-hole" aria-hidden="true" />
              <div className="badge-photo">
                <img
                  src="/assets/badge-vlad-photo.jpg"
                  alt="Vladislav Hoila"
                  width="1073"
                  height="1073"
                  draggable={false}
                />
              </div>
              <div className="badge-details">
                <h2>Vladislav Hoila</h2>
                <div className="badge-details-row">
                  <div className="badge-details-copy">
                    <div className="badge-reveal-mask">
                      <p className="badge-card-role">Full Stack Developer</p>
                    </div>
                    <p className="badge-availability">
                      <span aria-hidden="true" />
                      Available for Projects
                    </p>
                  </div>
                  <a
                    className="badge-qr"
                    href="https://www.linkedin.com/in/vladislav-hoila/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open Vladislav Hoila’s LinkedIn profile in a new tab"
                  >
                    <img
                      src="/assets/badge-linkedin-qr.png"
                      width="64"
                      height="64"
                      alt="Scan to open Vladislav Hoila’s LinkedIn profile"
                      draggable={false}
                    />
                  </a>
                </div>
                <p className="badge-id">ID: 36059346</p>
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
