import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export function BalloonHeading() {
  const root = useRef<HTMLHeadingElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [staticScene] = useState(() => matchMedia('(hover: none) and (pointer: coarse)').matches);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      import('./balloonScene').then(async ({ createBalloonScene }) => {
        if (disposed) return;
        const scene = await createBalloonScene(canvas.current!, root.current!, staticScene);
        if (disposed) { scene.dispose(); return; }
        cleanup = scene.dispose;
        setReady(true);
      }).catch(() => { /* Keep the accessible text fallback if WebGL fails. */ });
    }, { rootMargin: '300px' });
    observer.observe(root.current!);
    return () => { disposed = true; observer.disconnect(); cleanup?.(); };
  }, [staticScene]);
  return <h2 ref={root} id="career-heading" className="career-list-heading career-balloon-heading" data-career-reveal data-ready={ready}>
    <span>EXPERIENCE</span>
    {staticScene
      ? <canvas ref={canvas} className="career-balloon-static" aria-hidden="true" />
      : createPortal(<canvas ref={canvas} className="career-balloon-overlay" data-ready={ready} aria-hidden="true" />, document.body)}
  </h2>;
}
