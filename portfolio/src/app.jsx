import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight, Menu, Sparkles, X } from "lucide-react";
import { EASE, MotionProvider, SITE_OWNER, useMotion } from "./shared.js";
import "./styles.css";

const NAV_ITEMS = [
  { id: "work", label: "Work" },
  { id: "story", label: "Story" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

const HERO_LETTERS = "PORTFOLIO".split("");

const FACT_CARDS = [
  { label: "Disciplines", value: "Film · Motion · Web · Data" },
  { label: "Location", value: "India · Remote worldwide" },
  { label: "What ships", value: "Cinematic cuts & interactive builds" },
];

function AuroraBackground() {
  return (
    <div className="aurora" aria-hidden="true">
      <div className="aurora-blob aurora-blob--coral" />
      <div className="aurora-blob aurora-blob--lilac" />
      <div className="aurora-blob aurora-blob--peach" />
    </div>
  );
}

function CursorGlow() {
  const { canAnimate } = useMotion();

  useEffect(() => {
    if (!canAnimate) return undefined;
    if (!window.matchMedia || !window.matchMedia("(pointer: fine)").matches) return undefined;

    let raf = 0;
    let nextX = window.innerWidth * 0.5;
    let nextY = window.innerHeight * 0.35;

    const commit = () => {
      raf = 0;
      document.documentElement.style.setProperty("--cx", `${nextX}px`);
      document.documentElement.style.setProperty("--cy", `${nextY}px`);
    };

    const onMove = (event) => {
      nextX = event.clientX;
      nextY = event.clientY;
      if (!raf) raf = window.requestAnimationFrame(commit);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [canAnimate]);

  return <div className="cursor-glow" aria-hidden="true" />;
}

function Header({ activeSection }) {
  const { canAnimate, motionEnabled, toggleMotion } = useMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const menuButtonRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <a className="wordmark" href="#top" aria-label={`${SITE_OWNER.wordmark} — home`}>
            {SITE_OWNER.wordmark}
            <sup>®</sup>
          </a>

          <nav className="nav-links" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`nav-link${activeSection === item.id ? " is-active" : ""}`}
                aria-current={activeSection === item.id ? "location" : undefined}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="motion-toggle"
              aria-pressed={motionEnabled}
              onClick={toggleMotion}
            >
              <span className="motion-dot" aria-hidden="true" />
              <span>{motionEnabled ? "Motion on" : "Motion off"}</span>
            </button>

            <a className="header-cta" href={SITE_OWNER.whatsappHref} target="_blank" rel="noreferrer">
              Let&apos;s talk <ArrowUpRight size={15} aria-hidden="true" />
            </a>

            <button
              ref={menuButtonRef}
              type="button"
              className="menu-toggle"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <div className="reading-progress" aria-hidden="true">
          <motion.div
            className="reading-progress-fill"
            style={{ scaleX: canAnimate ? scrollYProgress : 0 }}
          />
        </div>
      </header>

      {menuOpen && (
        <div className="mobile-drawer" id="mobile-nav-drawer" role="dialog" aria-label="Mobile navigation">
          <nav className="mobile-drawer-links" aria-label="Mobile sections">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`mobile-drawer-link${activeSection === item.id ? " is-active" : ""}`}
                onClick={() => setMenuOpen(false)}
              >
                <span>{item.label}</span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            ))}
          </nav>

          <div className="mobile-drawer-foot">
            <a
              className="header-cta"
              style={{ justifyContent: "center" }}
              href={SITE_OWNER.whatsappHref}
              target="_blank"
              rel="noreferrer"
              onClick={() => setMenuOpen(false)}
            >
              Let&apos;s talk on WhatsApp <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </>
  );
}

function MagneticButton({ href, children }) {
  const { canAnimate } = useMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const btnRef = useRef(null);

  const handleMove = (event) => {
    if (!canAnimate || !btnRef.current) return;
    if (window.matchMedia && !window.matchMedia("(pointer: fine)").matches) return;
    const rect = btnRef.current.getBoundingClientRect();
    const dx = (event.clientX - (rect.left + rect.width / 2)) * 0.22;
    const dy = (event.clientY - (rect.top + rect.height / 2)) * 0.28;
    setOffset({ x: dx, y: dy });
  };

  const reset = () => setOffset({ x: 0, y: 0 });

  return (
    <motion.a
      ref={btnRef}
      href={href}
      className="magnetic-btn"
      onPointerMove={handleMove}
      onPointerLeave={reset}
      animate={canAnimate ? { x: offset.x, y: offset.y } : { x: 0, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 20, mass: 0.5 }}
    >
      {children}
    </motion.a>
  );
}

function PortraitStage({ heroRef }) {
  const { canAnimate } = useMotion();
  const [imgFailed, setImgFailed] = useState(false);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const portraitY = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 1.045]);

  const showRealImage = Boolean(SITE_OWNER.portraitSrc) && !imgFailed;

  return (
    <div className="hero-portrait-col">
      <motion.div
        className="hero-portrait-wrap"
        style={canAnimate ? { y: portraitY, scale: portraitScale } : undefined}
      >
        <div className="portrait-studio-light" aria-hidden="true" />

        {showRealImage ? (
          <img
            src={SITE_OWNER.portraitSrc}
            alt={SITE_OWNER.portraitAlt}
            width={1296}
            height={1944}
            fetchPriority="high"
            className="hero-portrait-img"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="portrait-fallback" role="img" aria-label={SITE_OWNER.portraitAlt}>
            <div className="portrait-fallback-frame">
              <svg
                className="portrait-silhouette"
                viewBox="0 0 240 320"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="sunnyRim" x1="0" y1="0" x2="240" y2="320" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#ff7a59" stopOpacity="0.8" />
                    <stop offset="55%" stopColor="#ffb38a" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#b9a3ff" stopOpacity="0.85" />
                  </linearGradient>
                </defs>
                <circle cx="120" cy="108" r="46" fill="url(#sunnyRim)" fillOpacity="0.22" stroke="url(#sunnyRim)" strokeWidth="1.5" />
                <path
                  d="M36 306C40 228 74 188 120 188C166 188 200 228 204 306"
                  fill="url(#sunnyRim)"
                  fillOpacity="0.16"
                  stroke="url(#sunnyRim)"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
            <div className="portrait-fallback-meta">
              <span>{SITE_OWNER.wordmark} · STUDIO LIGHT</span>
              <b>Asset/portrait.png</b>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

function Hero() {
  const { canAnimate } = useMotion();
  const heroRef = useRef(null);

  return (
    <section id="top" ref={heroRef} className="hero container" aria-labelledby="hero-name-heading">
      <div className="hero-stage">
        <div className="hero-bg-wordmark" aria-hidden="true">
          {HERO_LETTERS.map((letter, idx) =>
            canAnimate ? (
              <motion.span
                key={`${letter}-${idx}`}
                className="hero-bg-letter"
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.72, ease: EASE, delay: idx * 0.045 }}
              >
                {letter}
              </motion.span>
            ) : (
              <span key={`${letter}-${idx}`} className="hero-bg-letter">
                {letter}
              </span>
            ),
          )}
        </div>

        <div className="hero-left">
          <p className="hero-hello">Hello, I&apos;m</p>
          <h1 id="hero-name-heading" className="hero-name">
            {SITE_OWNER.wordmark}
            <span className="coral-dot">.</span>
            <span className="hero-name-full">{SITE_OWNER.fullName}</span>
          </h1>

          <ul className="hero-roles" aria-label="Roles">
            {SITE_OWNER.roles.map((role) => (
              <li key={role} className="hero-role-pill">
                {role}
              </li>
            ))}
          </ul>

          <p className="hero-statement">
            I engineer systems. I design experiences.
            <span>Raw footage and structured ideas, shaped into work that stays.</span>
          </p>

          <div className="hero-cta-row">
            <MagneticButton href="#work">
              See my work <ArrowUpRight size={17} aria-hidden="true" />
            </MagneticButton>
            <p className="hero-manifesto">Every scroll. A different feeling.</p>
          </div>
        </div>

        <PortraitStage heroRef={heroRef} />

        <div className="hero-right">
          <div className="hero-facts" aria-label="Practice overview">
            {FACT_CARDS.map((fact) => (
              <div key={fact.label} className="hero-fact-card">
                <span className="hero-fact-label">{fact.label}</span>
                <strong className="hero-fact-value">{fact.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="hero-bottom-bar">
        <a className="hero-bottom-link" href="#work">
          <Sparkles size={15} aria-hidden="true" />
          Open latest build
        </a>
        <a className="hero-bottom-link" href="#ticker">
          Scroll to discover <ArrowDown size={15} aria-hidden="true" />
        </a>
        <span className="hero-edition">2026 EDITION</span>
      </div>
    </section>
  );
}

function Ticker() {
  const items = SITE_OWNER.disciplines;
  return (
    <section id="ticker" className="ticker-section" aria-label="Disciplines ticker">
      <div className="ticker-viewport">
        <div className="ticker-track">
          {[0, 1].map((copy) => (
            <div className="ticker-group" key={copy} aria-hidden={copy === 1 ? "true" : undefined}>
              {items.map((item) => (
                <span key={`${copy}-${item}`} style={{ display: "inline-flex", alignItems: "center", gap: "24px" }}>
                  <span className="ticker-item">{item}</span>
                  <span className="ticker-star" aria-hidden="true">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function App() {
  const [activeSection, setActiveSection] = useState("work");

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (!sections.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActiveSection(visible.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <MotionProvider>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <AuroraBackground />
      <CursorGlow />

      <div className="page-shell">
        <Header activeSection={activeSection} />
        <main id="main-content">
          <Hero />
          <Ticker />
        </main>
      </div>
    </MotionProvider>
  );
}

const rootEl = document.getElementById("root");
if (rootEl) {
  createRoot(rootEl).render(<App />);
}
