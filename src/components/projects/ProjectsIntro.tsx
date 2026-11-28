import { useEffect, useRef, useState } from 'react';
import type { Application, SPEObject } from '@splinetool/runtime';
import './projects-intro.css';

/** The original public Spline drone scene, above the interactive project showcase. */
export function ProjectsIntro() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState('loading');
  useEffect(() => {
    const host = root.current!;
    const sceneCanvas = canvas.current!;
    const pointerArea = host.closest<HTMLElement>('.projects-showcase') ?? host;
    const controller = new AbortController();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let app: Application | undefined;
    let disposed = false;
    let started = false;
    let loaded = false;
    let visible = false;
    let frame = 0;
    let playing = false;
    let target: SPEObject | undefined;
    let origin = {x: 0, y: 0};
    let lastPointer = {x: NaN, y: NaN};
    // Drive the target only from real pointer movement in heading-local coordinates.
    // A page scroll must not turn the stationary cursor into a new flight target.
    const move = (event: PointerEvent) => {
      if (!target || reduced.matches || event.pointerType === 'touch') return;
      if (event.clientX === lastPointer.x && event.clientY === lastPointer.y) return;
      lastPointer = {x: event.clientX, y: event.clientY};
      const bounds = pointerArea.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
      const y = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
      target.position.x = origin.x + x * 620;
      target.position.y = origin.y - y * 70;
      app?.requestRender();
      host.dataset.flightTarget = `${target.position.x.toFixed(2)},${target.position.y.toFixed(2)}`;
    };
    const sync = () => {
      if (!loaded || !app) return;
      const shouldPlay = visible && !document.hidden && !reduced.matches;
      if (shouldPlay) {
        if (!playing) app.play();
        app.requestRender();
      } else app.stop();
      playing = shouldPlay;
      host.dataset.scenePlaying = String(shouldPlay);
    };
    const resize = () => {
      if (!app || !loaded) return;
      app.setSize(sceneCanvas.clientWidth, sceneCanvas.clientHeight);
      app.setZoom(.6634204312890624 * Math.min(host.clientWidth / 1200, 1.5));
      app.requestRender();
    };
    const load = async () => {
      if (started) return;
      started = true;
      try {
        const [{ Application }, response] = await Promise.all([
          import('@splinetool/runtime'),
          fetch('/assets/projects/drone/scene.splinecode', { signal: controller.signal }),
        ]);
        if (!response.ok) throw new Error('Scene unavailable');
        const data = await response.arrayBuffer();
        if (disposed) return;
        app = new Application(sceneCanvas, { renderer: 'webgl', renderMode: 'auto', htmlContentMode: 'none' });
        await app.start(data, { interactive: !reduced.matches });
        if (disposed) { app.dispose(); return; }
        loaded = true;
        app.setBackgroundColor('transparent');
        target = app.findObjectByName('Target');
        if (target) origin = {x: target.position.x, y: target.position.y};
        resize();
        setState('ready');
        // Let the static reduced-motion scene paint before pausing its timeline.
        frame = requestAnimationFrame(() => { frame = requestAnimationFrame(sync); });
      } catch {
        if (!disposed) { app?.dispose(); setState('unavailable'); }
      }
    };
    const preload = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { preload.disconnect(); void load(); }
    }, { rootMargin: '450px' });
    const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    const size = new ResizeObserver(resize);
    // The canvas extends below the heading: keep it running while any of the
    // actual drone viewport is visible, not only while the heading is on screen.
    preload.observe(host); visibility.observe(sceneCanvas); size.observe(sceneCanvas);
    pointerArea.addEventListener('pointermove', move, {passive: true});
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
    return () => {
      disposed = true; controller.abort(); cancelAnimationFrame(frame);
      preload.disconnect(); visibility.disconnect(); size.disconnect();
      pointerArea.removeEventListener('pointermove', move);
      document.removeEventListener('visibilitychange', sync);
      reduced.removeEventListener('change', sync);
      app?.dispose();
    };
  }, []);
  return <section ref={root} id="projects-intro" className="projects-intro" aria-labelledby="projects-intro-heading" data-scene-state={state}>
    <h2 id="projects-intro-heading">PROJECTS</h2>
    <p className="projects-featured-label">FEATURED WORK</p>
    <canvas ref={canvas} className="projects-intro-scene" aria-label="Interactive drone that follows your pointer" role="img" />
  </section>;
}
