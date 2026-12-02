import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

import ScrollExpand from './components/ScrollExpand';
import ScrollStack, { ScrollStackItem } from './components/ScrollStack';
import { useDownloadGuide } from './components/DownloadGuide';

gsap.registerPlugin(ScrollTrigger, SplitText);

/* ---------- small pieces ---------- */

const Mark = ({ size = 28 }) => (
  <svg className="mark" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
    <rect width="64" height="64" fill="#000" />
    <polygon points="10,50 19,50 26,34 17,34" fill="#f1ecdd" />
    <polygon points="24,50 33,50 40,24 31,24" fill="#f1ecdd" />
    <polygon points="38,50 47,50 54,14 45,14" fill="#ff6a1a" />
  </svg>
);

const WinIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
    <path d="M3 4.6l8.2-1.1v8H3zM12.2 3.4L21 2v9.5h-8.8zM3 12.5h8.2v8l-8.2-1.1zM12.2 12.5H21V22l-8.8-1.3z" />
  </svg>
);

const Arrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="square">
    <path d="M12 4v13M6 12l6 6 6-6M5 21h14" />
  </svg>
);

const DownloadBtn = ({ className = '', children = 'Download for Windows' }) => {
  const openGuide = useDownloadGuide();
  return (
    <button type="button" className={`dl-btn ${className}`.trim()} onClick={openGuide}>
      <WinIcon />
      <span>{children}</span>
      <Arrow />
    </button>
  );
};

const FlameSvg = ({ size = 110 }) => (
  <svg className="flame" width={size * 0.75} height={size} viewBox="0 0 24 32" aria-hidden="true">
    <defs>
      <linearGradient id="fo" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffb347" />
        <stop offset="1" stopColor="#ff4d00" />
      </linearGradient>
      <linearGradient id="fi" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff2b0" />
        <stop offset="1" stopColor="#ffc233" />
      </linearGradient>
    </defs>
    <path fill="url(#fo)" d="M12.4 0.8c.9 5 4 7.2 6.2 10.6 1.6 2.5 2.7 5.2 2.7 8.5 0 6.4-4 11.1-9.3 11.1S2.7 26.3 2.7 19.9c0-3.4 1.2-5.7 2.9-7.6.5 2.3 1.5 3.6 2.8 4.4-.8-5.5.4-10.4 4-15.9z" />
    <path fill="url(#fi)" d="M12 17.2c.6 2.5 3.6 4.1 3.6 8a3.6 3.6 0 0 1-7.2 0c0-2 .9-3.1 1.8-4.4.5 1 1 1.6 1.8 1.9-.3-2.1-.2-3.7 0-5.5z" />
  </svg>
);

/* a deterministic little heatmap for the streak card */
const heat = (() => {
  let s = 11;
  return Array.from({ length: 49 }, (_, i) => {
    s = (s * 9301 + 49297) % 233280;
    const r = s / 233280;
    if (i > 44) return 4;
    return r < 0.12 ? 0 : r < 0.35 ? 1 : r < 0.65 ? 2 : r < 0.88 ? 3 : 4;
  });
})();

const week = [
  ['Mon', 52],
  ['Tue', 71],
  ['Wed', 38],
  ['Thu', 84],
  ['Fri', 63],
  ['Sat', 92],
  ['Sun', 47]
];

const also = [
  ['Floating timer', 'Pop the timer out and it stays on top of every app. Drag it anywhere, pop it back in when you are done.'],
  ['Lecture downloads', 'Download one lecture or a whole folder. Downloaded lectures play from your computer, even with no internet.'],
  ['Works offline', 'Timer, sessions, goals, ticks and notes are kept on your computer and sync the moment you are back online.'],
  ['Updates itself', 'New features show up on their own. No reinstalling every time something improves.'],
  ['PDF in its own window', 'Open any PDF in a separate window. Focus mode never blocks it, so notes stay one click away.'],
  ['Lives in your tray', 'Close the window and Community keeps quietly working in the tray. Links open in your normal browser.']
];

const steps = [
  ['Download', 'Grab the installer. It is one file.'],
  ['Install', 'Run it. If Windows SmartScreen shows a warning, choose More info, then Run anyway.'],
  ['Sign in', 'Continue with Google. It opens your browser and brings you straight back to the app.']
];

/* ---------- page ---------- */

export default function App() {
  const root = useRef(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cancelled = false;
    let ctx;

    const intro = root.current.querySelector('.intro');

    /* ---- smooth scrolling (Lenis, synced with ScrollTrigger) ---- */
    let lenis;
    let tick;
    let onAnchor;
    if (!reduce) {
      lenis = new Lenis({ duration: 1.2, easing: t => 1 - Math.pow(1 - t, 4), smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      tick = time => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      lenis.stop(); /* locked while the intro plays */

      onAnchor = e => {
        const link = e.target.closest('a[href^="#"]');
        if (!link) return;
        const id = link.getAttribute('href');
        const target = id === '#top' ? 0 : document.querySelector(id);
        if (target === null) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: id === '#top' ? 0 : -64, duration: 1.4 });
      };
      document.addEventListener('click', onAnchor);
    }

    const start = () => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        /* ---- reduced motion: show everything, no choreography ---- */
        if (reduce) {
          intro.remove();
          gsap.set('.hero-word, .hero-svg, .hero-actions', { autoAlpha: 1 });
          return;
        }

        /* ---- intro + hero ---- */
        document.body.style.overflow = 'hidden';
        const introSplit = SplitText.create('.intro-word', { type: 'chars' });
        const heroSplit = SplitText.create('.hero-word', { type: 'chars' });
        gsap.set('.hero-word', { autoAlpha: 1 });
        gsap.set(heroSplit.chars, { yPercent: 120 });
        gsap.set('.hero-svg', { autoAlpha: 0, y: 60 });
        gsap.set('.hero-actions', { autoAlpha: 0, y: 24 });
        gsap.set('.nav', { yPercent: -100 });

        const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
        tl.from(introSplit.chars, { yPercent: 110, opacity: 0, duration: 0.8, stagger: 0.04 })
          .from('.intro-bars polygon', { yPercent: 120, duration: 0.7, stagger: 0.1, ease: 'back.out(2)' }, 0)
          .to('.intro', { yPercent: -100, duration: 0.9, ease: 'power4.inOut' }, '+=0.35')
          .add(() => {
            document.body.style.overflow = '';
            intro.style.display = 'none';
            lenis && lenis.start();
          })
          .to('.nav', { yPercent: 0, duration: 0.8 }, '-=0.5')
          .to(heroSplit.chars, { yPercent: 0, duration: 1, stagger: 0.03 }, '-=0.6')
          .to('.hero-svg', { autoAlpha: 1, y: 0, duration: 1.1 }, '-=0.7')
          .to('.hero-actions', { autoAlpha: 1, y: 0, duration: 0.8 }, '-=0.5')
          .add(() => ScrollTrigger.refresh());

        /* hero art parallax */
        gsap.to('.hero-svg', {
          yPercent: -6,
          ease: 'none',
          scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
        });

        /* ---- scroll progress bar in the nav ---- */
        gsap.to('.nav-progress', {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 0.2 }
        });

        /* ---- marquee ---- */
        const track = root.current.querySelector('.marquee-track');
        const loop = gsap.to(track, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
        ScrollTrigger.create({
          trigger: '.marquee',
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: self => {
            gsap.to(loop, { timeScale: 1 + Math.min(Math.abs(self.getVelocity()) / 400, 5), duration: 0.2, overwrite: true });
            gsap.to(loop, { timeScale: 1, duration: 1.2, delay: 0.2, overwrite: 'auto' });
          }
        });

        /* ---- big headings: lines rise out of a mask ---- */
        gsap.utils.toArray('[data-split]').forEach(el => {
          SplitText.create(el, {
            type: 'lines',
            mask: 'lines',
            autoSplit: true,
            onSplit(self) {
              return gsap.from(self.lines, {
                yPercent: 115,
                duration: 1,
                ease: 'power4.out',
                stagger: 0.09,
                scrollTrigger: { trigger: el, start: 'top 88%', once: true }
              });
            }
          });
        });

        /* ---- everything marked data-rise fades up in batches ---- */
        gsap.set('[data-rise]', { autoAlpha: 0, y: 42 });
        ScrollTrigger.batch('[data-rise]', {
          start: 'top 90%',
          once: true,
          onEnter: batch =>
            gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out', overwrite: true })
        });

        /* ---- flame flicker ---- */
        gsap.to('.flame', {
          scaleY: 1.06,
          scaleX: 0.96,
          transformOrigin: '50% 100%',
          duration: 0.5,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut'
        });

        /* ---- report bars grow when the card scrolls into view ---- */
        gsap.set('.bar-fill', { scaleY: 0, transformOrigin: '50% 100%' });
        ScrollTrigger.create({
          trigger: '.chart',
          start: 'top 85%',
          once: true,
          onEnter: () => gsap.to('.bar-fill', { scaleY: 1, duration: 0.9, stagger: 0.07, ease: 'back.out(1.4)' })
        });

        /* ---- streak heatmap fills in ---- */
        gsap.set('.heat i', { scale: 0 });
        ScrollTrigger.create({
          trigger: '.heat',
          start: 'top 85%',
          once: true,
          onEnter: () =>
            gsap.to('.heat i', { scale: 1, duration: 0.4, stagger: { each: 0.012, from: 'start' }, ease: 'back.out(2)' })
        });

        /* ---- download section ---- */
        gsap.from('.dl-step', {
          x: -40,
          autoAlpha: 0,
          stagger: 0.15,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.dl-steps', start: 'top 85%', once: true }
        });
        gsap.fromTo(
          '.dl-art img',
          { yPercent: 8 },
          {
            yPercent: -8,
            ease: 'none',
            scrollTrigger: { trigger: '.download', start: 'top bottom', end: 'bottom top', scrub: true }
          }
        );
        gsap.from('.dl-giant span', {
          yPercent: 110,
          duration: 1.1,
          stagger: 0.12,
          ease: 'power4.out',
          scrollTrigger: { trigger: '.dl-giant', start: 'top 90%', once: true }
        });

        /* ---- magnetic-ish press on download buttons ---- */
        gsap.utils.toArray('.dl-btn').forEach(btn => {
          btn.addEventListener('pointerdown', () => gsap.to(btn, { scale: 0.97, duration: 0.1 }));
          btn.addEventListener('pointerup', () => gsap.to(btn, { scale: 1, duration: 0.3, ease: 'back.out(3)' }));
          btn.addEventListener('pointerleave', () => gsap.to(btn, { scale: 1, duration: 0.3 }));
        });
      }, root);

      /* layout shifts after fonts / images: let ScrollTrigger re-measure */
      window.addEventListener('load', () => ScrollTrigger.refresh());
      setTimeout(() => ScrollTrigger.refresh(), 600);
    };

    document.fonts.ready.then(start);

    return () => {
      cancelled = true;
      document.body.style.overflow = '';
      if (lenis) {
        document.removeEventListener('click', onAnchor);
        gsap.ticker.remove(tick);
        lenis.destroy();
      }
      ctx && ctx.revert();
    };
  }, []);

  const mq = [
    'Community app',
    'Block apps',
    'Leaderboard',
    'Streak',
    'Study report',
    'Floating timer',
    'Works offline'
  ];

  return (
    <div ref={root}>
      {/* ---------- intro ---------- */}
      <div className="intro" aria-hidden="true">
        <svg className="intro-bars" viewBox="6 10 52 40" width="84">
          <polygon points="10,50 19,50 26,34 17,34" fill="#f1ecdd" />
          <polygon points="24,50 33,50 40,24 31,24" fill="#f1ecdd" />
          <polygon points="38,50 47,50 54,14 45,14" fill="#ff6a1a" />
        </svg>
        <div className="intro-word">Community</div>
      </div>

      {/* ---------- nav ---------- */}
      <header className="nav">
        <a className="brand" href="#top" aria-label="Community home">
          <Mark />
          <span>Community</span>
        </a>
        <nav className="nav-links" aria-label="Sections">
          <a href="#features">What it does</a>
          <a href="#also">Also inside</a>
          <a href="#download">Download</a>
        </nav>
        <a className="nav-cta" href="#download">
          Get the app
        </a>
        <span className="nav-progress" />
      </header>

      <main id="top">
        {/* ---------- hero ---------- */}
        <section className="hero">
          <h1 className="hero-word" aria-label="Community">
            Community
          </h1>
          <img className="hero-svg" src="/img/wilderness.svg" alt="Friends exploring the wilderness together" />
          <div className="hero-actions">
            <DownloadBtn />
            <a className="ghost-btn" href="#features">
              See what it does
            </a>
          </div>
        </section>

        {/* ---------- marquee ---------- */}
        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {[...mq, ...mq, ...mq, ...mq].map((t, i) => (
              <span key={i}>
                {t}
                <i />
              </span>
            ))}
          </div>
        </div>

        {/* ---------- scroll expand ---------- */}
        <section className="expand" id="preview" aria-label="App preview">
          <ScrollExpand
            src="/app-preview.webp"
            alt="The Community desktop app showing the study timer, leaderboard, streak and focus mode"
            title="Your study desk"
            scrollHint="Scroll"
            useWindowScroll
            mediaZoom={1.35}
            startRadius={0}
            scrollDistance={1.1}
            holdDistance={0.3}
          >
            <p className="kicker kicker--light">One window</p>
            <h2 className="expand-h">Everything you need to lock in.</h2>
            <p className="expand-p">
              Timer, community, leaderboard, streak and reports. One app, one place, no tab hopping.
            </p>
            <DownloadBtn className="dl-btn--light" />
          </ScrollExpand>
        </section>

        {/* ---------- features ---------- */}
        <section className="features" id="features">
          <div className="section-head">
            <p className="kicker" data-rise>
              What it does
            </p>
            <h2 data-split>Five things that make studying stick.</h2>
          </div>

          <ScrollStack
            useWindowScroll
            stackPosition={104}
            itemDistance={140}
            itemStackDistance={26}
            itemScale={0.035}
            baseScale={0.85}
            dimAmount={0.12}
            holdDistance={120}
          >
            {/* 1 · community */}
            <ScrollStackItem itemClassName="feat feat--paper">
              <div className="feat-copy">
                <p className="feat-tag">
                  <b>01</b> Community app
                </p>
                <h3>A study room that is always open.</h3>
                <p>
                  Join channels, chat with everyone who is studying, and see who is online right now. Share files and
                  images, and read announcements from the admin.
                </p>
                <ul>
                  <li>Channels and live chat</li>
                  <li>Share files and images</li>
                  <li>See who is here</li>
                </ul>
              </div>
              <div className="feat-vis feat-vis--sand">
                <img src="/img/friends-online.svg" alt="A phone showing friends who are online" />
              </div>
            </ScrollStackItem>

            {/* 2 · block apps */}
            <ScrollStackItem itemClassName="feat feat--black">
              <div className="feat-copy">
                <p className="feat-tag">
                  <b>02</b> Block apps
                </p>
                <h3>Open the wrong app. Get sent back.</h3>
                <p>
                  While your timer runs, any app that is not on your allowed list is covered by a full-screen{' '}
                  <em>Return to study</em> screen. You choose what stays allowed.
                </p>
                <ul>
                  <li>Allow apps, websites and window titles</li>
                  <li>Turns on and off instantly</li>
                  <li>PDFs and study tools stay open</li>
                </ul>
              </div>
              <div className="feat-vis feat-vis--ember">
                <div className="blocker">
                  <div className="blocker-bar">
                    <span />
                    <span />
                    <span />
                  </div>
                  <div className="blocker-body">
                    <p className="blocker-k">Focus mode</p>
                    <p className="blocker-h">Return to study</p>
                    <p className="blocker-s">Instagram is not on your allowed list.</p>
                    <span className="blocker-btn">Back to study</span>
                    <div className="blocker-chips">
                      <span>Zoom</span>
                      <span>PDFs</span>
                      <span>ChatGPT</span>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollStackItem>

            {/* 3 · leaderboard */}
            <ScrollStackItem itemClassName="feat feat--paper">
              <div className="feat-copy">
                <p className="feat-tag">
                  <b>03</b> Leaderboard
                </p>
                <h3>See exactly where you stand.</h3>
                <p>
                  Ranked by study time for today, this week, this month or all time. A little healthy competition goes a
                  long way when it is your friends on the list.
                </p>
                <ul>
                  <li>Today, Week, Month, All time</li>
                  <li>Streaks shown next to every name</li>
                  <li>Updates as people study</li>
                </ul>
              </div>
              <div className="feat-vis feat-vis--sand">
                <img className="wide" src="/img/positive-attitude.svg" alt="People celebrating their progress" />
              </div>
            </ScrollStackItem>

            {/* 4 · streak */}
            <ScrollStackItem itemClassName="feat feat--sand">
              <div className="feat-copy">
                <p className="feat-tag">
                  <b>04</b> Streak
                </p>
                <h3>Show up every day. Watch it grow.</h3>
                <p>
                  Study a little each day and the flame keeps burning. Miss a day and it goes out, so you will think
                  twice before skipping.
                </p>
                <ul>
                  <li>Current and best streak</li>
                  <li>Tiers as your streak gets longer</li>
                  <li>A heatmap of every day you showed up</li>
                </ul>
              </div>
              <div className="feat-vis feat-vis--paper">
                <div className="streak-card">
                  <div className="streak-top">
                    <FlameSvg size={96} />
                    <div>
                      <p className="streak-num">24</p>
                      <p className="streak-unit">days in a row</p>
                    </div>
                  </div>
                  <div className="heat">
                    {heat.map((l, i) => (
                      <i key={i} className={`h${l}`} />
                    ))}
                  </div>
                </div>
              </div>
            </ScrollStackItem>

            {/* 5 · report */}
            <ScrollStackItem itemClassName="feat feat--paper">
              <div className="feat-copy">
                <p className="feat-tag">
                  <b>05</b> Study report
                </p>
                <h3>Your week, in numbers.</h3>
                <p>
                  See study time per day, time per goal, and a day-by-day log, so you know where the hours really went
                  and what to fix next week.
                </p>
                <ul>
                  <li>Study time per day</li>
                  <li>Time spent on each goal</li>
                  <li>Day-by-day history</li>
                </ul>
              </div>
              <div className="feat-vis feat-vis--sand">
                <div className="chart" role="img" aria-label="Bar chart of study minutes per weekday">
                  <p className="chart-title">Study time</p>
                  <div className="chart-bars">
                    {week.map(([d, v], i) => (
                      <div className="bar" key={d}>
                        <span className="bar-v">{Math.round((v / 60) * 10) / 10}h</span>
                        <div className="bar-track">
                          <div className={`bar-fill${i === 5 ? ' bar-fill--hot' : ''}`} style={{ height: `${v}%` }} />
                        </div>
                        <span className="bar-d">{d}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollStackItem>
          </ScrollStack>
        </section>

        {/* ---------- also inside ---------- */}
        <section className="also" id="also">
          <div className="section-head">
            <p className="kicker" data-rise>
              Also inside the desktop app
            </p>
            <h2 data-split>Things a browser tab can never do.</h2>
          </div>
          <div className="also-grid">
            {also.map(([t, d], i) => (
              <article className="also-card" key={t} data-rise>
                <span className="also-n">{String(i + 1).padStart(2, '0')}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ---------- download ---------- */}
        <section className="download" id="download">
          <div className="dl-inner">
            <div className="dl-copy">
              <p className="kicker kicker--light">Download</p>
              <h2 className="dl-giant" aria-label="Lock in.">
                <span>Lock</span> <span>in.</span>
              </h2>
              <p className="dl-lead">Get Community for Windows and start your first session in a couple of minutes.</p>
              <DownloadBtn className="dl-btn--big" />
              <p className="dl-meta">Windows 10 / 11</p>

              <ol className="dl-steps">
                {steps.map(([t, d], i) => (
                  <li className="dl-step" key={t}>
                    <b>{i + 1}</b>
                    <div>
                      <h3>{t}</h3>
                      <p>{d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="dl-art">
              <img src="/img/a-day-off.svg" alt="Friends relaxing outdoors after a good study day" />
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <a className="brand" href="#top">
          <Mark size={24} />
          <span>Community</span>
        </a>
        <p>Study together. Stay locked in.</p>
        <p className="foot-small">© {new Date().getFullYear()} Community</p>
      </footer>
    </div>
  );
}
