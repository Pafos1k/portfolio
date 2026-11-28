import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export function ExperienceComputer() {
  const host = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      import('./computerScene').then(({ createComputerScene }) => {
        if (disposed || !host.current) return;
        const scene = createComputerScene(host.current, () => dialog.current?.showModal());
        cleanup = scene.dispose;
      }).catch(() => { if (!disposed) setFailed(true); });
    }, { rootMargin: '250px' });
    observer.observe(host.current!);
    return () => { disposed = true; observer.disconnect(); cleanup?.(); };
  }, []);
  return <div className="career-computer">
    <div ref={host} className="computer-canvas" role="button" tabIndex={0} aria-label="Enlarge childhood photo" onKeyDown={event => { if(event.key === 'Enter' || event.key === ' ') { event.preventDefault(); dialog.current?.showModal(); } }} />
    {createPortal(<dialog ref={dialog} className="computer-photo-dialog" onClick={event => { if(event.target === event.currentTarget) dialog.current?.close(); }}>
      <button className="computer-photo-close" aria-label="Close photo" onClick={() => dialog.current?.close()}>
        <span aria-hidden="true" />
      </button>
      <img src="/assets/experience-2011.png" alt="Childhood photo at the computer" />
    </dialog>, document.body)}
    {failed && <p className="computer-help">The 3D scene could not load. Please reload to try again.</p>}
  </div>;
}
