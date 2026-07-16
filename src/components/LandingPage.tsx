import React, { useEffect, useRef, useState } from 'react';

interface LandingPageProps {
  onEnterWorkshop: () => void;
}

const steps = [
  { number: '01', title: 'Allow camera', text: 'Give your browser one-time permission. Your video stays on your device.' },
  { number: '02', title: 'Move your hand', text: 'Point, pinch, pause, and glide through the air like a real brush.' },
  { number: '03', title: 'Make something', text: 'Shape a stroke, switch colors, undo, and export your finished piece.' },
];

const features = [
  ['✦', 'Gesture control', 'Intuitive movements map to every canvas action.'],
  ['∿', 'Natural drawing', 'Smooth motion turns your hand into an expressive brush.'],
  ['⌁', 'Mouse fallback', 'Keep the full toolkit when you do not have a camera.'],
  ['↓', 'PNG export', 'Save crisp, high-resolution artwork when you are ready.'],
];

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterWorkshop }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState(0);
  const [visibleSections, setVisibleSections] = useState<Set<string>>(new Set(['landing-hero']));
  const [scrollY, setScrollY] = useState(0);
  const landingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-landing-section]'));
    const observer = new IntersectionObserver((entries) => {
      setVisibleSections((current) => {
        const next = new Set(current);
        entries.forEach((entry) => {
          if (entry.isIntersecting) next.add(entry.target.id);
        });
        return next;
      });
    }, { threshold: 0.12 });
    sections.forEach((section) => observer.observe(section));
    const scrollContainer = landingRef.current;
    const onScroll = () => setScrollY(scrollContainer?.scrollTop ?? window.scrollY);
    onScroll();
    scrollContainer?.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      scrollContainer?.removeEventListener('scroll', onScroll);
    };
  }, []);

  const scrollTo = (id: string) => {
    const target = document.getElementById(id);
    const scrollContainer = landingRef.current;
    if (target && scrollContainer) {
      scrollContainer.scrollTo({ top: Math.max(0, target.offsetTop - 72), behavior: 'smooth' });
    }
    setMenuOpen(false);
  };

  const reveal = (id: string) => visibleSections.has(id) ? ' landing-revealed' : '';

  return (
    <div ref={landingRef} className="landing-page">
      <div className="landing-orb landing-orb-left" style={{ transform: `translate3d(0, ${scrollY * 0.12}px, 0)` }} aria-hidden="true" />
      <div className="landing-orb landing-orb-right" style={{ transform: `translate3d(0, ${scrollY * -0.08}px, 0)` }} aria-hidden="true" />

      <header className="landing-nav">
        <button className="landing-wordmark" onClick={() => scrollTo('landing-hero')} aria-label="Air Canvas home">
          <span className="landing-mark">∿</span>
          <span>Air <em>Canvas</em></span>
        </button>
        <nav className={`landing-links${menuOpen ? ' landing-links-open' : ''}`}>
          <button onClick={() => scrollTo('landing-how')}>How it works</button>
          <button onClick={() => scrollTo('landing-features')}>Features</button>
          <button onClick={() => scrollTo('landing-faq')}>FAQ</button>
          <button className="landing-nav-cta" onClick={onEnterWorkshop}>Enter workshop <span>→</span></button>
        </nav>
        <button className="landing-menu" onClick={() => setMenuOpen((open) => !open)} aria-label="Toggle navigation">
          {menuOpen ? '×' : '☰'}
        </button>
      </header>

      <main>
        <section id="landing-hero" data-landing-section className={`landing-hero landing-section${reveal('landing-hero')}`}>
          <div className="landing-hero-copy">
            <span className="landing-eyebrow"><i /> Real-time hand tracking, in your browser</span>
            <h1>Draw without <span>touching</span> anything.</h1>
            <p>Air Canvas turns your webcam into a brush. Move your hand through the air and watch luminous strokes appear on an infinite canvas.</p>
            <div className="landing-actions">
              <button className="landing-primary" onClick={onEnterWorkshop}>Try it with your camera <span>↗</span></button>
              <button className="landing-secondary" onClick={() => scrollTo('landing-how')}>See how it works <span>→</span></button>
            </div>
            <div className="landing-proof"><span>◉</span> Runs locally in your browser <span>⌁</span> Mouse fallback included</div>
          </div>
          <div className="landing-hero-art" aria-label="Animated hand-drawn stroke preview">
            <div className="landing-canvas-grid" />
            <svg viewBox="0 0 620 430" role="img" aria-hidden="true">
              <defs>
                <linearGradient id="landing-ink" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0" stopColor="#00d9ff" /><stop offset="0.52" stopColor="#6c63ff" /><stop offset="1" stopColor="#ff67b3" />
                </linearGradient>
                <filter id="landing-glow"><feGaussianBlur stdDeviation="7" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
              </defs>
              <path className="landing-stroke-glow" d="M60 320 C 130 235, 176 365, 260 285 S 380 165, 465 245 S 560 160, 552 75" />
              <path className="landing-stroke" d="M60 320 C 130 235, 176 365, 260 285 S 380 165, 465 245 S 560 160, 552 75" />
            </svg>
            <div className="landing-hand"><span>☝</span></div>
            <span className="landing-status"><i /> Camera live</span>
            <span className="landing-hint">✦ Pinch to draw</span>
            <div className="landing-palette"><b /><b /><b /><b /><b /></div>
          </div>
        </section>

        <section id="landing-how" data-landing-section className={`landing-section landing-content-section${reveal('landing-how')}`}>
          <div className="landing-section-heading"><span>How it works</span><h2>Three steps between you and <em>the canvas.</em></h2></div>
          <div className="landing-step-grid">{steps.map((step) => <article className="landing-card" key={step.number}><strong>{step.number}</strong><div className="landing-step-icon">{step.number === '01' ? '◉' : step.number === '02' ? '☝' : '✦'}</div><h3>{step.title}</h3><p>{step.text}</p></article>)}</div>
        </section>

        <section id="landing-features" data-landing-section className={`landing-section landing-content-section${reveal('landing-features')}`}>
          <div className="landing-section-heading"><span>Features</span><h2>A studio built around <em>your hands.</em></h2></div>
          <div className="landing-feature-grid">{features.map(([icon, title, text]) => <article className="landing-feature" key={title}><div>{icon}</div><h3>{title}</h3><p>{text}</p></article>)}</div>
        </section>

        <section id="landing-faq" data-landing-section className={`landing-section landing-faq-section${reveal('landing-faq')}`}>
          <div className="landing-section-heading landing-centered"><span>FAQ</span><h2>Questions, <em>answered.</em></h2></div>
          <div className="landing-faq-list">{[
            ['Do I need to install anything?', 'No. Air Canvas runs entirely in a modern browser. Open the workshop, allow camera access, and start drawing.'],
            ['Where does my video go?', 'Nowhere. Frames are processed on-device and never uploaded.'],
            ['What if I do not want to use my camera?', 'Use mouse-only mode from the permission screen. Every core tool and export option remains available.'],
          ].map(([question, answer], index) => <div className="landing-faq-item" key={question}><button onClick={() => setActiveFaq(activeFaq === index ? -1 : index)} aria-expanded={activeFaq === index}><span>{question}</span><b>{activeFaq === index ? '−' : '+'}</b></button>{activeFaq === index && <p>{answer}</p>}</div>)}</div>
        </section>

        <section className="landing-final-cta"><div className="landing-final-glow" /><h2>Your hand is the <em>brush.</em></h2><p>Open the workshop and start drawing in less than ten seconds.</p><button className="landing-primary" onClick={onEnterWorkshop}>Enter the workshop <span>→</span></button></section>
      </main>
      <footer className="landing-footer"><span>Air <em>Canvas</em></span><small>Made with your hands.</small><button onClick={() => scrollTo('landing-hero')}>Back to top ↑</button></footer>
    </div>
  );
};
