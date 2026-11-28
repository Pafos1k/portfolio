import { useEffect, useRef, useState } from 'react';

export function CollabRibbon() {
  const [phone, setPhone] = useState(() => matchMedia('(max-width: 900px)').matches);
  useEffect(() => {
    const media = matchMedia('(max-width: 900px)');
    const update = () => setPhone(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const controller = new AbortController();
    let cleanup: (() => void) | undefined;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      import('./collabRibbonScene').then(async ({ createCollabRibbon }) => {
        if (controller.signal.aborted || !host.current) return;
        const dispose = await createCollabRibbon(host.current, controller.signal);
        if (controller.signal.aborted) dispose(); else cleanup = dispose;
      }).catch(() => { /* Retain the readable heading if WebGL or font loading fails. */ });
    }, { rootMargin: '250px' });
    observer.observe(host.current!);
    return () => { controller.abort(); observer.disconnect(); cleanup?.(); };
  }, [phone]);
  return <div ref={host} className="collab-ribbon" aria-hidden="true" />;
}
