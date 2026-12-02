import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { DOWNLOAD_URL } from '../config';

const GuideContext = createContext(() => {});

/* Any download button calls this to open the guide popup. */
export const useDownloadGuide = () => useContext(GuideContext);

const startDownload = () => {
  const a = document.createElement('a');
  a.href = DOWNLOAD_URL;
  a.download = '';
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
};

export function DownloadGuideProvider({ children }) {
  const [open, setOpen] = useState(false);
  const okRef = useRef(null);
  const closeRef = useRef(null);
  const lastFocus = useRef(null);

  const show = useCallback(() => {
    lastFocus.current = document.activeElement;
    setOpen(true);
  }, []);

  const hide = useCallback(() => setOpen(false), []);

  const confirm = useCallback(() => {
    startDownload();
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    okRef.current?.focus();

    const onKey = e => {
      if (e.key === 'Escape') {
        hide();
        return;
      }
      if (e.key === 'Tab') {
        /* keep focus inside the dialog */
        const items = [closeRef.current, okRef.current].filter(Boolean);
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      lastFocus.current?.focus?.();
    };
  }, [open, hide]);

  return (
    <GuideContext.Provider value={show}>
      {children}
      {open && (
        <div
          className="dg-overlay"
          data-lenis-prevent
          onMouseDown={e => e.target === e.currentTarget && hide()}
        >
          <div className="dg-modal" role="dialog" aria-modal="true" aria-labelledby="dg-title">
            <button ref={closeRef} type="button" className="dg-x" onClick={hide} aria-label="Close">
              ×
            </button>

            <p className="kicker kicker--light">Before you download</p>
            <h2 id="dg-title" className="dg-title">Windows may show a warning. That is normal.</h2>
            <p className="dg-lead">
              Community is a new app and its installer is not yet signed, so Windows SmartScreen
              shows a blue &ldquo;Windows protected your PC&rdquo; screen. The file is safe to run.
              Just follow these two steps:
            </p>

            <ol className="dg-steps">
              <li className="dg-step">
                <div className="dg-step-head">
                  <b>1</b>
                  <p>Click <strong>More info</strong></p>
                </div>
                <img
                  src="/img/smartscreen-1.png"
                  alt="Windows protected your PC screen with a More info link"
                  loading="lazy"
                />
              </li>
              <li className="dg-step">
                <div className="dg-step-head">
                  <b>2</b>
                  <p>Then click <strong>Run anyway</strong></p>
                </div>
                <img
                  src="/img/smartscreen-2.png"
                  alt="Windows protected your PC screen with a Run anyway button"
                  loading="lazy"
                />
              </li>
            </ol>

            <div className="dg-actions">
              <button type="button" className="dg-ghost" onClick={hide}>Cancel</button>
              <button ref={okRef} type="button" className="dg-ok" onClick={confirm}>
                OK, start download
              </button>
            </div>
          </div>
        </div>
      )}
    </GuideContext.Provider>
  );
}
