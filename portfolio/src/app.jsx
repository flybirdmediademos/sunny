import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Database,
  Film,
  Globe,
  Image as ImageIcon,
  Layers,
  Menu,
  MoveHorizontal,
  Palette,
  Pause,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Video,
  X,
} from "lucide-react";
import projectsData from "./data/projects.json";
import brandsData from "./data/brands.json";
import { EASE, MotionProvider, Reveal, SITE_OWNER, useMotion } from "./shared.js";
import {
  AboutSection,
  AgentsRailSection,
  BuildingInPublicSection,
  ContactSection,
  DataPipelineSection,
  FooterSection,
  JourneySection,
  ProductSpotlightSection,
} from "./extras.jsx";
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

const FEATURED_PROJECTS = projectsData.filter((item) => item.featured).slice(0, 3);
const PAGE_SIZE = 9;

const CHAPTERS = [
  {
    id: "discipline",
    num: "01",
    tabLabel: "01 · Discipline",
    prefix: "Data engineer by",
    word: "DISCIPLINE",
    line: "Clean pipelines, structured thinking, and systems designed to hold up under pressure.",
    rows: [
      [
        { kind: "mono", text: "[01 // ARCHITECTURE]" },
        { kind: "outline", text: "SYSTEMS" },
      ],
      [
        { kind: "grad", text: "FLOW" },
        { kind: "serif", text: "with clarity" },
      ],
      [
        { kind: "solid", text: "SCHEMA" },
        { kind: "pills", items: ["Ingest", "Transform", "Serve"] },
      ],
      [
        { kind: "serif", text: "built for" },
        { kind: "outline", text: "SCALE" },
      ],
      [
        { kind: "mono", text: "END-TO-END" },
        { kind: "pills", items: ["Structured", "Reliable", "Observable"] },
      ],
    ],
  },
  {
    id: "obsession",
    num: "02",
    tabLabel: "02 · Obsession",
    prefix: "Designer by",
    word: "OBSESSION",
    line: "Typography, pacing, color grading, and motion frames tuned down to the millisecond.",
    rows: [
      [
        { kind: "mono", text: "[02 // VISUAL CRAFT]" },
        { kind: "solid", text: "FRAME" },
      ],
      [
        { kind: "serif", text: "cut with" },
        { kind: "grad", text: "RHYTHM" },
      ],
      [
        { kind: "outline", text: "COLOR" },
        { kind: "pills", items: ["DaVinci", "Motion", "Editorial"] },
      ],
      [
        { kind: "grad", text: "TYPE" },
        { kind: "serif", text: "that breathes" },
      ],
      [
        { kind: "mono", text: "24 FPS · WEB" },
        { kind: "pills", items: ["Condensed", "Film-lit", "Tactile"] },
      ],
    ],
  },
  {
    id: "choice",
    num: "03",
    tabLabel: "03 · Choice",
    prefix: "Builder by",
    word: "CHOICE",
    line: "Shipping real interfaces, interactive stories, and edits from first concept to final frame.",
    rows: [
      [
        { kind: "mono", text: "[03 // EXECUTION]" },
        { kind: "grad", text: "SHIP" },
      ],
      [
        { kind: "outline", text: "REAL" },
        { kind: "serif", text: "experiences" },
      ],
      [
        { kind: "solid", text: "CRAFT" },
        { kind: "pills", items: ["React", "Motion", "Post-production"] },
      ],
      [
        { kind: "serif", text: "made to" },
        { kind: "grad", text: "STAY" },
      ],
      [
        { kind: "mono", text: "CONCEPT → RELEASE" },
        { kind: "pills", items: ["Fast", "Accessible", "Human"] },
      ],
    ],
  },
];

const SERVICES = [
  {
    number: "01",
    title: "Video editing & pacing",
    description: "Raw footage shaped into polished, engaging stories with seamless transitions and a clear point of view.",
    icon: Video,
    large: true,
    preview: "./Asset/services/editing-preview.svg",
    previewAlt: "Video editing timeline preview with layered tracks and playhead",
    actionLabel: "Watch widescreen cut",
    projectId: "widescreen-cut",
  },
  {
    number: "02",
    title: "Motion graphics & kinetic type",
    description: "Dynamic typography, visual effects, and motion-led sequences engineered to hold attention.",
    icon: Layers,
    large: true,
    preview: "./Asset/services/motion-preview.svg",
    previewAlt: "Bezier motion curve preview using [0.22, 1, 0.36, 1] easing",
    actionLabel: "Watch vertical reel",
    projectId: "vertical-reel-01",
  },
  {
    number: "03",
    title: "Color grading & finishing",
    description: "Mood, depth, and filmic contrast shaped through considered color treatments in DaVinci Resolve.",
    icon: Palette,
    large: false,
    actionLabel: "Inspect frame breakdown",
    href: "#breakdown",
  },
  {
    number: "04",
    title: "Web design & interactive UI",
    description: "Expressive, accessible web pages where scroll choreography enhances real semantic HTML.",
    icon: Globe,
    large: false,
    actionLabel: "Explore the three sides",
    href: "#story",
  },
  {
    number: "05",
    title: "Data pipelines & systems",
    description: "Structured ingestion, processing, and serving flows designed for clarity and dependability.",
    icon: Database,
    large: false,
    actionLabel: "Inspect data pipeline",
    href: "#pipeline",
  },
];

const TYPE_META = {
  website: { label: "Website", icon: Globe },
  youtube: { label: "Film", icon: Film },
  drive: { label: "Film", icon: Film },
  video: { label: "Film", icon: Film },
  render: { label: "Film breakdown", icon: Layers },
  image: { label: "Still", icon: ImageIcon },
};

function getOriginalUrl(project) {
  if (!project) return null;
  if (project.originalUrl) return project.originalUrl;
  if (project.type === "website") return project.media || null;
  if (project.type === "youtube" && project.media) {
    return `https://www.youtube.com/watch?v=${project.media}`;
  }
  if (project.type === "drive" && project.media) {
    return `https://drive.google.com/file/d/${project.media}/view`;
  }
  if (project.type === "video") return project.media || null;
  if (project.type === "image") return project.media || project.image || null;
  if (project.type === "render") return project.media || null;
  return null;
}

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
          <div className="hero-portrait-frame">
            <img
              src={SITE_OWNER.portraitSrc}
              alt={SITE_OWNER.portraitAlt}
              width={SITE_OWNER.portraitWidth || 683}
              height={SITE_OWNER.portraitHeight || 1024}
              fetchPriority="high"
              className="hero-portrait-img"
              onError={() => setImgFailed(true)}
            />
            <div className="hero-portrait-shade" aria-hidden="true" />
          </div>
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

function Hero({ onOpenLatest }) {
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
        <button
          type="button"
          className="hero-bottom-link"
          style={{ background: "transparent", border: 0, cursor: "pointer" }}
          onClick={(event) => onOpenLatest(FEATURED_PROJECTS[0], event.currentTarget)}
        >
          <Sparkles size={15} aria-hidden="true" />
          Open latest build
        </button>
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

const IS_LOCAL_HOST =
  typeof window !== "undefined" &&
  (window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost");

function WorkCard({ project, index, onOpen }) {
  const { canAnimate } = useMotion();
  const [imgFailed, setImgFailed] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 0, py: 0 });
  const cardRef = useRef(null);
  const videoRef = useRef(null);

  const typeInfo = TYPE_META[project.type] || TYPE_META.image;
  const TypeIcon = typeInfo.icon;
  const isVertical = project.format === "9:16";
  const isLocalVideo = IS_LOCAL_HOST && project.type === "video" && Boolean(project.media) && !videoFailed;

  const handlePointerMove = (event) => {
    if (!canAnimate || !cardRef.current) return;
    if (window.matchMedia && !window.matchMedia("(pointer: fine)").matches) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * 7).toFixed(2)),
      ry: Number((nx * 8).toFixed(2)),
      px: Number((-nx * 14).toFixed(2)),
      py: Number((-ny * 10).toFixed(2)),
    });
  };

  const handleMouseEnter = () => {
    if (canAnimate && videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  };

  const resetTilt = () => {
    setTilt({ rx: 0, ry: 0, px: 0, py: 0 });
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  return (
    <Reveal as="article" className="work-card" delay={index * 0.06}>
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onMouseEnter={handleMouseEnter}
        onPointerLeave={resetTilt}
        style={
          canAnimate
            ? {
                transform: `perspective(960px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                transition: "transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)",
              }
            : undefined
        }
      >
        <button
          type="button"
          className="work-card-trigger"
          onClick={(event) => onOpen(project, event.currentTarget)}
          aria-label={`Open ${project.title} (${typeInfo.label})`}
        >
          <div className="work-card-media">
            <span className="work-type-tag work-type-tag--overlay">
              <TypeIcon size={12} aria-hidden="true" />
              {typeInfo.label}
            </span>

            <div
              className="work-card-media-inner"
              style={
                canAnimate
                  ? { transform: `translate3d(${tilt.px}px, ${tilt.py}px, 0) scale(1.03)` }
                  : undefined
              }
            >
              {isLocalVideo ? (
                <div className="work-card-video-wrap">
                  <video
                    ref={videoRef}
                    src={project.media}
                    poster={project.image || undefined}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="work-card-video"
                    onError={() => setVideoFailed(true)}
                  />
                  <div className="work-card-video-overlay">
                    <div className="work-card-poster-top">
                      <span />
                      <span className="work-poster-format">
                        {project.format ? `${project.format} · ${project.duration || ""}` : project.year}
                      </span>
                    </div>
                    <div className="work-poster-bottom">
                      <span>{project.category}</span>
                      <span className="work-play-pill" aria-hidden="true">
                        <Play size={14} fill="currentColor" />
                      </span>
                    </div>
                  </div>
                </div>
              ) : project.image && !imgFailed ? (
                <div className="work-card-video-wrap">
                  <img
                    src={project.image}
                    alt={project.title}
                    width={project.imageWidth || 800}
                    height={project.imageHeight || 550}
                    loading="lazy"
                    className="work-card-img"
                    onError={() => setImgFailed(true)}
                  />
                  <div className="work-card-video-overlay">
                    <div className="work-card-poster-top">
                      <span />
                      <span className="work-poster-format">
                        {project.format ? `${project.format} · ${project.duration || ""}` : project.year}
                      </span>
                    </div>
                    <div className="work-poster-bottom">
                      <span>{project.category}</span>
                      <span className="work-play-pill" aria-hidden="true">
                        <Play size={14} fill="currentColor" />
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className={`work-card-poster${isVertical ? " work-card-poster--vertical" : ""}`}>
                  <div className="work-card-poster-top">
                    <span />
                    <span className="work-poster-format">
                      {project.format ? `${project.format} · ${project.duration || ""}` : project.year}
                    </span>
                  </div>
                  <div className="work-poster-word">
                    {isVertical ? (
                      <>
                        FRAME <em>after</em> FRAME
                      </>
                    ) : (
                      <>
                        CUT <em>to</em> FEEL
                      </>
                    )}
                  </div>
                  <div className="work-poster-bottom">
                    <span>{project.category}</span>
                    <span className="work-play-pill" aria-hidden="true">
                      <Play size={14} fill="currentColor" />
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="work-card-body">
            <div className="work-card-meta">
              <span>{project.category}</span>
              <span>{project.year}</span>
            </div>
            <h3 className="work-card-title">{project.title}</h3>
            <p className="work-card-desc">{project.description}</p>
            <div className="work-card-foot">
              <span>{project.role}</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </div>
          </div>
        </button>
      </div>
    </Reveal>
  );
}

function ToolBadge({ brand }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="tool-chip">
      {brand.file && !imgFailed ? (
        <img
          src={brand.file}
          alt=""
          width={36}
          height={36}
          loading="lazy"
          className="tool-chip-icon"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <span
          className="tool-chip-icon"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            border: "1px solid var(--line)",
            background: "var(--panel)",
            fontWeight: 700,
            fontSize: "0.78rem",
            color: "var(--peach)",
          }}
        >
          {brand.code || brand.name.slice(0, 2)}
        </span>
      )}
      <div>
        <span className="tool-chip-name">{brand.name}</span>
        {brand.note && <span className="tool-chip-note">{brand.note}</span>}
      </div>
    </div>
  );
}

function ToolsRail() {
  const { canAnimate } = useMotion();
  const [userPaused, setUserPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const trackRef = useRef(null);
  const offsetRef = useRef(0);
  const halfWidthRef = useRef(0);

  const isAutoPaused = !canAnimate || userPaused || hoverPaused || focusPaused || showAll;

  const syncTrack = useCallback((nextOffset) => {
    const track = trackRef.current;
    if (!track) return;
    const half = halfWidthRef.current || track.scrollWidth / 2 || 1;
    halfWidthRef.current = half;
    let wrapped = nextOffset % half;
    if (wrapped > 0) wrapped -= half;
    offsetRef.current = wrapped;
    track.style.transform = `translate3d(${wrapped}px, 0, 0)`;
  }, []);

  useEffect(() => {
    if (showAll) return undefined;
    const track = trackRef.current;
    if (!track) return undefined;

    halfWidthRef.current = track.scrollWidth / 2;
    if (isAutoPaused) return undefined;

    let raf = 0;
    let last = performance.now();

    const step = (now) => {
      const dt = Math.min(48, now - last);
      last = now;
      syncTrack(offsetRef.current - dt * 0.045);
      raf = window.requestAnimationFrame(step);
    };

    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [isAutoPaused, showAll, syncTrack]);

  const stepRail = (delta) => {
    syncTrack(offsetRef.current + delta);
  };

  return (
    <Reveal className="tools-rail-wrap" delay={0.1}>
      <div className="tools-rail-head">
        <p className="tools-rail-label">Creative stack &amp; finishing tools</p>
        <div className="tools-rail-controls">
          <button
            type="button"
            className="rail-btn"
            aria-label="Previous tools"
            disabled={showAll}
            onClick={() => stepRail(220)}
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="rail-btn"
            aria-label="Next tools"
            disabled={showAll}
            onClick={() => stepRail(-220)}
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="rail-btn"
            aria-pressed={userPaused}
            onClick={() => setUserPaused((prev) => !prev)}
          >
            {userPaused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
            <span>{userPaused ? "Resume" : "Pause"}</span>
          </button>
          <button
            type="button"
            className="rail-btn"
            aria-expanded={showAll}
            onClick={() => setShowAll((prev) => !prev)}
          >
            {showAll ? "Rail view" : "See all"}
          </button>
        </div>
      </div>

      {showAll ? (
        <div className="tools-grid-all">
          {brandsData.map((brand) => (
            <ToolBadge key={brand.name} brand={brand} />
          ))}
        </div>
      ) : (
        <div
          className="tools-rail-viewport"
          onMouseEnter={() => setHoverPaused(true)}
          onMouseLeave={() => setHoverPaused(false)}
          onFocus={() => setFocusPaused(true)}
          onBlur={() => setFocusPaused(false)}
        >
          <div className="tools-rail-track" ref={trackRef}>
            {[0, 1].map((copy) => (
              <div
                key={copy}
                style={{ display: "flex", gap: "12px" }}
                aria-hidden={copy === 1 ? "true" : undefined}
              >
                {brandsData.map((brand) => (
                  <ToolBadge key={`${copy}-${brand.name}`} brand={brand} />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </Reveal>
  );
}

function WorkArchive({ onOpenProject }) {
  const { canAnimate } = useMotion();
  const [expanded, setExpanded] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projectsData.map((item) => item.category).filter(Boolean)));
    return ["All", ...unique];
  }, []);

  const filteredProjects = useMemo(() => {
    if (!expanded) return FEATURED_PROJECTS;
    const normalized = query.trim().toLowerCase();
    return projectsData.filter((item) => {
      const catMatch = activeCategory === "All" || item.category === activeCategory;
      if (!catMatch) return false;
      if (!normalized) return true;
      return [item.title, item.description, item.category, item.role]
        .filter(Boolean)
        .some((val) => val.toLowerCase().includes(normalized));
    });
  }, [expanded, activeCategory, query]);

  const visibleProjects = expanded ? filteredProjects.slice(0, visibleLimit) : filteredProjects;
  const hasMore = expanded && filteredProjects.length > visibleLimit;

  return (
    <section id="work" className="section-pad container" aria-labelledby="work-heading">
      <Reveal className="work-header">
        <div>
          <p className="section-kicker">01 · Selected builds &amp; cuts</p>
          <h2 id="work-heading" className="section-title">
            WORK THAT <span className="serif-accent">moves.</span>
          </h2>
        </div>

        <div className="work-header-right">
          <p className="work-lead">
            Featured projects crafted with rhythm, motion, and clarity. Open any piece to preview it in place.
          </p>
          <button
            type="button"
            className="archive-toggle-btn"
            aria-expanded={expanded}
            onClick={() => {
              setExpanded((prev) => !prev);
              setVisibleLimit(PAGE_SIZE);
            }}
          >
            {expanded ? "Featured only" : `All work (${projectsData.length})`}
          </button>
        </div>
      </Reveal>

      {expanded && (
        <div className="archive-controls">
          <div className="filter-tabs" role="tablist" aria-label="Filter projects by category">
            {categories.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`filter-tab${active ? " is-active" : ""}`}
                  onClick={() => {
                    setActiveCategory(category);
                    setVisibleLimit(PAGE_SIZE);
                  }}
                >
                  <span>{category}</span>
                  {active &&
                    (canAnimate ? (
                      <motion.span
                        layoutId="archive-filter-underline"
                        className="filter-underline"
                        transition={{ duration: 0.32, ease: EASE }}
                      />
                    ) : (
                      <span className="filter-underline" />
                    ))}
                </button>
              );
            })}
          </div>

          <label className="archive-search-wrap">
            <Search size={16} className="archive-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="archive-search-input"
              placeholder="Search work..."
              aria-label="Search projects"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setVisibleLimit(PAGE_SIZE);
              }}
            />
          </label>
        </div>
      )}

      {visibleProjects.length > 0 ? (
        <div className="work-grid">
          {visibleProjects.map((project, index) => (
            <WorkCard
              key={project.id || project.title}
              project={project}
              index={index}
              onOpen={onOpenProject}
            />
          ))}
        </div>
      ) : (
        <div className="work-empty" role="status">
          No projects match &ldquo;{query}&rdquo; in {activeCategory}.
        </div>
      )}

      {hasMore && (
        <div className="work-more-row">
          <button
            type="button"
            className="show-more-btn"
            onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
          >
            Show more ({filteredProjects.length - visibleLimit} remaining)
          </button>
        </div>
      )}

      <ToolsRail />
    </section>
  );
}

function WorkDialog({ project, openerRef, onClose }) {
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);

  const [embedState, setEmbedState] = useState("loading");
  const [retryKey, setRetryKey] = useState(0);
  const [stillFailed, setStillFailed] = useState(false);
  const [renderIndex, setRenderIndex] = useState(0);
  const [renderMode, setRenderMode] = useState("final");

  const useDriveFallback =
    project?.type === "video" && Boolean(project?.driveId) && (!IS_LOCAL_HOST || stillFailed);
  const isEmbed = project?.type === "youtube" || project?.type === "drive" || useDriveFallback;

  useEffect(() => {
    if (!project) return undefined;
    setEmbedState("loading");
    setStillFailed(false);
    setRenderIndex(0);
    setRenderMode("final");

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      openerRef.current?.focus();
    };
  }, [project, openerRef, onClose]);

  useEffect(() => {
    if (!project || !isEmbed || embedState !== "loading") return undefined;
    const timer = window.setTimeout(() => {
      setEmbedState("timeout");
    }, 10000);
    return () => window.clearTimeout(timer);
  }, [project, isEmbed, embedState, retryKey]);

  if (!project) return null;

  const typeInfo = TYPE_META[project.type] || TYPE_META.image;
  const originalUrl = getOriginalUrl(project);
  const isVertical = project.format === "9:16";

  const embedSrc =
    project.type === "youtube"
      ? `https://www.youtube-nocookie.com/embed/${project.media}?rel=0`
      : project.type === "drive"
        ? `https://drive.google.com/file/d/${project.media}/preview`
        : useDriveFallback
          ? `https://drive.google.com/file/d/${project.driveId}/preview`
          : null;

  const renders = Array.isArray(project.renders) ? project.renders : [];
  const activeRender = renders[renderIndex] || null;
  const activeRenderSrc = activeRender ? activeRender[renderMode] || activeRender.final || activeRender.solid : null;

  return (
    <div
      className="work-dialog-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="work-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="work-dialog-title"
      >
        <div className="work-dialog-head">
          <p className="work-dialog-kicker">
            {typeInfo.label} · {project.category}
            {project.format ? ` · ${project.format}` : ""}
          </p>
          <button
            ref={closeBtnRef}
            type="button"
            className="work-dialog-close"
            aria-label="Close work preview"
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="work-dialog-stage">
          {project.type === "video" && project.media && !useDriveFallback && (
            <div className={`work-dialog-embed-wrap${isVertical ? " work-dialog-embed-wrap--vertical" : ""}`}>
              {embedState === "loading" && (
                <div className="work-dialog-loader" role="status">
                  <span className="loading-ring" aria-hidden="true" />
                  <span>Loading video…</span>
                </div>
              )}

              {stillFailed ? (
                <div className="work-dialog-timeout" role="alert">
                  <p style={{ margin: 0 }}>Could not play local video file.</p>
                </div>
              ) : (
                <video
                  key={project.id}
                  src={project.media}
                  controls
                  autoPlay
                  playsInline
                  preload="metadata"
                  className="work-dialog-video"
                  onLoadedData={() => setEmbedState("ready")}
                  onError={() => {
                    setEmbedState(project.driveId ? "loading" : "ready");
                    setStillFailed(true);
                  }}
                />
              )}
            </div>
          )}

          {isEmbed && embedSrc && (
            <div className={`work-dialog-embed-wrap${isVertical ? " work-dialog-embed-wrap--vertical" : ""}`}>
              {embedState === "loading" && (
                <div className="work-dialog-loader" role="status">
                  <span className="loading-ring" aria-hidden="true" />
                  <span>Loading player…</span>
                </div>
              )}

              {embedState === "timeout" ? (
                <div className="work-dialog-timeout" role="alert">
                  <p style={{ margin: 0 }}>The embedded player took too long to respond.</p>
                  <button
                    type="button"
                    className="retry-btn"
                    onClick={() => {
                      setEmbedState("loading");
                      setRetryKey((k) => k + 1);
                    }}
                  >
                    <RotateCcw size={15} aria-hidden="true" />
                    Retry preview
                  </button>
                </div>
              ) : (
                <iframe
                  key={`${project.id}-${retryKey}`}
                  src={embedSrc}
                  title={`${project.title} — embedded player`}
                  className="work-dialog-iframe"
                  allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                  allowFullScreen
                  onLoad={() => setEmbedState("ready")}
                />
              )}
            </div>
          )}

          {project.type === "image" && (
            <div style={{ padding: "16px", display: "flex", justifyContent: "center", width: "100%" }}>
              {(project.media || project.image) && !stillFailed ? (
                <img
                  src={project.media || project.image}
                  alt={project.title}
                  width={1200}
                  height={800}
                  className="work-dialog-img"
                  onError={() => setStillFailed(true)}
                />
              ) : (
                <div className="work-dialog-timeout">Still image unavailable.</div>
              )}
            </div>
          )}

          {project.type === "website" && (
            <div style={{ padding: "20px", width: "100%", textAlign: "center" }}>
              {project.image && !stillFailed ? (
                <img
                  src={project.image}
                  alt={`${project.title} preview`}
                  width={1200}
                  height={750}
                  className="work-dialog-img"
                  style={{ marginInline: "auto", borderRadius: "14px", border: "1px solid var(--line)" }}
                  onError={() => setStillFailed(true)}
                />
              ) : (
                <div className="work-dialog-timeout">
                  <Globe size={30} color="#ff7a59" aria-hidden="true" />
                  <p style={{ margin: 0 }}>Live web build preview</p>
                </div>
              )}
            </div>
          )}

          {project.type === "render" && (
            <div style={{ width: "100%" }}>
              <div style={{ padding: "16px", display: "flex", justifyContent: "center" }}>
                {activeRenderSrc && !stillFailed ? (
                  <img
                    src={activeRenderSrc}
                    alt={`${project.title} — ${renderMode} pass`}
                    width={1200}
                    height={750}
                    className="work-dialog-img"
                    onError={() => setStillFailed(true)}
                  />
                ) : (
                  <div className="work-dialog-timeout">Breakdown frame unavailable.</div>
                )}
              </div>

              {renders.length > 0 && (
                <div className="render-toolbar">
                  <div className="render-mode-group" role="group" aria-label="Frame pass mode">
                    <button
                      type="button"
                      className={`render-mode-btn${renderMode === "final" ? " is-active" : ""}`}
                      aria-pressed={renderMode === "final"}
                      onClick={() => {
                        setStillFailed(false);
                        setRenderMode("final");
                      }}
                    >
                      Final pass
                    </button>
                    <button
                      type="button"
                      className={`render-mode-btn${renderMode === "solid" ? " is-active" : ""}`}
                      aria-pressed={renderMode === "solid"}
                      onClick={() => {
                        setStillFailed(false);
                        setRenderMode("solid");
                      }}
                    >
                      Solid pass
                    </button>
                  </div>

                  {renders.length > 1 && (
                    <div className="render-mode-group" role="group" aria-label="Select breakdown frame">
                      {renders.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          className={`render-mode-btn${renderIndex === idx ? " is-active" : ""}`}
                          onClick={() => {
                            setStillFailed(false);
                            setRenderIndex(idx);
                          }}
                        >
                          Frame {String(idx + 1).padStart(2, "0")}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="work-dialog-foot">
          <div>
            <h2 id="work-dialog-title" className="work-dialog-title">
              {project.title}
            </h2>
            <p className="work-dialog-role">
              {project.role}
              {project.year ? ` · ${project.year}` : ""}
              {project.duration ? ` · ${project.duration}` : ""}
            </p>
            <p className="work-dialog-desc">{project.description}</p>
          </div>

          {originalUrl && (
            <a className="work-dialog-action" href={originalUrl} target="_blank" rel="noreferrer">
              {project.type === "website" ? "Visit website" : "Open original"}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
        </div>
      </section>
    </div>
  );
}

function renderCompositionToken(token, key) {
  if (token.kind === "mono") {
    return (
      <span key={key} className="comp-mono">
        {token.text}
      </span>
    );
  }
  if (token.kind === "outline") {
    return (
      <span key={key} className="comp-outline">
        {token.text}
      </span>
    );
  }
  if (token.kind === "solid") {
    return (
      <span key={key} className="comp-solid">
        {token.text}
      </span>
    );
  }
  if (token.kind === "grad") {
    return (
      <span key={key} className="comp-grad">
        {token.text}
      </span>
    );
  }
  if (token.kind === "serif") {
    return (
      <span key={key} className="comp-serif">
        {token.text}
      </span>
    );
  }
  if (token.kind === "pills") {
    return (
      <span key={key} className="comp-pills">
        {token.items.map((item) => (
          <span key={item} className="comp-pill">
            {item}
          </span>
        ))}
      </span>
    );
  }
  return null;
}

function ThreeSides() {
  const { canAnimate } = useMotion();
  const sectionRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window === "undefined") return true;
    return window.innerWidth > 800;
  });

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth > 800);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const isScrollDriven = canAnimate && isDesktop;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (!isScrollDriven) return;
    const nextIdx = latest < 0.34 ? 0 : latest < 0.68 ? 1 : 2;
    setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
  });

  const handleSelectChapter = (idx) => {
    setActiveIndex(idx);
    if (isScrollDriven && sectionRef.current) {
      const top = sectionRef.current.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(0, sectionRef.current.offsetHeight - window.innerHeight);
      const targetY = top + scrollable * (idx === 0 ? 0.04 : idx === 1 ? 0.5 : 0.96);
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  const chapter = CHAPTERS[activeIndex] || CHAPTERS[0];

  return (
    <section
      id="story"
      ref={sectionRef}
      className={`chapters-section${isScrollDriven ? "" : " is-static"}`}
      aria-labelledby="three-sides-heading"
    >
      <div className="chapters-sticky">
        <div className="container chapters-grid">
          <div className="chapter-left">
            <p className="section-kicker">02 · One builder, three sides</p>
            <h2 id="three-sides-heading" className="sr-only">
              One builder, three sides
            </h2>
            <p className="chapter-prefix">{chapter.prefix}</p>

            {canAnimate ? (
              <motion.p
                key={chapter.id}
                className="chapter-word grad-text"
                initial={{ y: 20, filter: "blur(8px)", opacity: 0 }}
                animate={{ y: 0, filter: "blur(0px)", opacity: 1 }}
                transition={{ duration: 0.55, ease: EASE }}
              >
                {chapter.word}
              </motion.p>
            ) : (
              <p className="chapter-word grad-text">{chapter.word}</p>
            )}

            <p className="chapter-line">{chapter.line}</p>

            <div className="chapter-tabs" role="tablist" aria-label="Builder chapters">
              {CHAPTERS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={activeIndex === idx}
                  className={`chapter-tab${activeIndex === idx ? " is-active" : ""}`}
                  onClick={() => handleSelectChapter(idx)}
                >
                  {item.tabLabel}
                </button>
              ))}
            </div>

            <div className="chapter-progress" aria-hidden="true">
              {isScrollDriven ? (
                <motion.div className="chapter-progress-fill" style={{ scaleX: scrollYProgress }} />
              ) : (
                <div
                  className="chapter-progress-fill"
                  style={{ transform: `scaleX(${(activeIndex + 1) / CHAPTERS.length})` }}
                />
              )}
            </div>
          </div>

          <div className="chapter-stage" aria-live="polite">
            <span className="chapter-bg-num" aria-hidden="true">
              {chapter.num}
            </span>

            <div className="chapter-comp-rows" key={chapter.id}>
              {chapter.rows.map((row, rIdx) =>
                canAnimate ? (
                  <motion.div
                    key={`${chapter.id}-row-${rIdx}`}
                    className="chapter-comp-row"
                    initial={{ y: 18, filter: "blur(8px)", opacity: 0 }}
                    animate={{ y: 0, filter: "blur(0px)", opacity: 1 }}
                    transition={{ duration: 0.52, ease: EASE, delay: rIdx * 0.06 }}
                  >
                    {row.map((token, tIdx) => renderCompositionToken(token, `${rIdx}-${tIdx}`))}
                  </motion.div>
                ) : (
                  <div key={`${chapter.id}-row-${rIdx}`} className="chapter-comp-row">
                    {row.map((token, tIdx) => renderCompositionToken(token, `${rIdx}-${tIdx}`))}
                  </div>
                ),
              )}
            </div>
          </div>
        </div>
      </div>

      <ul className="sr-only" aria-label="All three sides summary">
        {CHAPTERS.map((item) => (
          <li key={item.id}>
            <h3>
              {item.prefix} {item.word}
            </h3>
            <p>{item.line}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function BentoServiceCard({ service, index, onOpenProject }) {
  const { canAnimate } = useMotion();
  const [imgFailed, setImgFailed] = useState(false);
  const cardRef = useRef(null);
  const Icon = service.icon;

  const handlePointerMove = (event) => {
    if (!canAnimate || !cardRef.current) return;
    if (window.matchMedia && !window.matchMedia("(pointer: fine)").matches) return;
    const rect = cardRef.current.getBoundingClientRect();
    cardRef.current.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    cardRef.current.style.setProperty("--my", `${event.clientY - rect.top}px`);
  };

  const handleActivate = (event) => {
    if (service.projectId) {
      const target = projectsData.find((p) => p.id === service.projectId) || projectsData[0];
      if (target) onOpenProject(target, event.currentTarget);
      return;
    }
    if (service.href) {
      const el = document.querySelector(service.href);
      if (el) {
        el.scrollIntoView({ behavior: canAnimate ? "smooth" : "auto" });
      }
    }
  };

  return (
    <Reveal
      as="article"
      delay={index * 0.05}
      className={`bento-card${service.large ? " bento-card--large" : ""}`}
    >
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        style={{ height: "100%", position: "relative" }}
      >
        <div className="bento-spotlight" aria-hidden="true" />
        <button type="button" className="bento-trigger" onClick={handleActivate}>
          <div className="bento-top">
            <span className="bento-num">{service.number}</span>
            <span className="bento-icon-wrap" aria-hidden="true">
              <Icon size={18} strokeWidth={1.7} />
            </span>
          </div>

          {service.large && (
            <div className="bento-preview">
              {service.preview && !imgFailed ? (
                <img
                  src={service.preview}
                  alt={service.previewAlt}
                  width={640}
                  height={340}
                  loading="lazy"
                  onError={() => setImgFailed(true)}
                />
              ) : (
                <div
                  style={{
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "var(--muted)",
                    fontSize: "0.82rem",
                  }}
                >
                  Preview unavailable
                </div>
              )}
            </div>
          )}

          <div>
            <h3 className="bento-title">{service.title}</h3>
            <p className="bento-desc">{service.description}</p>
          </div>

          <span className="bento-action">
            {service.actionLabel} <ArrowUpRight size={15} aria-hidden="true" />
          </span>
        </button>
      </div>
    </Reveal>
  );
}

function ServicesBento({ onOpenProject }) {
  return (
    <section id="services" className="section-pad container" aria-labelledby="services-heading">
      <Reveal className="work-header">
        <div>
          <p className="section-kicker">03 · Capabilities</p>
          <h2 id="services-heading" className="section-title">
            WHAT I <span className="serif-accent">build.</span>
          </h2>
        </div>
        <p className="work-lead">
          Five focused disciplines across film post-production, kinetic motion, interactive web, and data flow.
        </p>
      </Reveal>

      <div className="bento-grid">
        {SERVICES.map((service, index) => (
          <BentoServiceCard
            key={service.number}
            service={service}
            index={index}
            onOpenProject={onOpenProject}
          />
        ))}
      </div>
    </section>
  );
}

function FilmBreakdown() {
  const { canAnimate } = useMotion();
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const [splitValue, setSplitValue] = useState(50);
  const [hasDragged, setHasDragged] = useState(false);
  const [isDraggingPointer, setIsDraggingPointer] = useState(false);
  const [firstImgFailed, setFirstImgFailed] = useState(false);
  const [lastImgFailed, setLastImgFailed] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (!canAnimate || hasDragged) return;
    const mapped = Math.round(22 + latest * 56);
    setSplitValue(Math.max(12, Math.min(88, mapped)));
  });

  const updateFromPointer = (clientX) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const pct = Math.round(((clientX - rect.left) / Math.max(1, rect.width)) * 100);
    setHasDragged(true);
    setSplitValue(Math.max(0, Math.min(100, pct)));
  };

  return (
    <section
      id="breakdown"
      ref={sectionRef}
      className="breakdown-section section-pad"
      aria-labelledby="breakdown-heading"
    >
      <div className="container breakdown-layout">
        <Reveal className="breakdown-copy">
          <p className="section-kicker">04 · Film breakdown</p>
          <h2 id="breakdown-heading" className="section-title">
            FIRST FRAME. <span className="serif-accent">last frame.</span>
          </h2>
          <p className="breakdown-desc">
            Scroll moves the cut between ungraded log space and the coral-and-lilac finished pass until you take the handle yourself.
          </p>

          <div className="breakdown-legend">
            <span className="breakdown-legend-item">
              <span className="legend-swatch legend-swatch--first" aria-hidden="true" />
              First frame (log base)
            </span>
            <span className="breakdown-legend-item">
              <span className="legend-swatch legend-swatch--last" aria-hidden="true" />
              Last frame (final grade)
            </span>
          </div>

          <div className="breakdown-mode-row">
            <span className="breakdown-badge">
              {hasDragged ? `Manual cut · ${splitValue}%` : canAnimate ? `Scroll-synced · ${splitValue}%` : `Static cut · ${splitValue}%`}
            </span>
            {hasDragged && canAnimate && (
              <button
                type="button"
                className="breakdown-reset-btn"
                onClick={() => setHasDragged(false)}
              >
                Sync back to scroll
              </button>
            )}
          </div>
        </Reveal>

        <Reveal className="breakdown-stage-wrap" delay={0.08}>
          <div
            ref={stageRef}
            className="breakdown-stage"
            style={{ "--split": `${splitValue}%` }}
            onPointerDown={(event) => {
              setIsDraggingPointer(true);
              event.currentTarget.setPointerCapture?.(event.pointerId);
              updateFromPointer(event.clientX);
            }}
            onPointerMove={(event) => {
              if (isDraggingPointer) updateFromPointer(event.clientX);
            }}
            onPointerUp={() => setIsDraggingPointer(false)}
            onPointerCancel={() => setIsDraggingPointer(false)}
          >
            <div className="breakdown-layer">
              {!firstImgFailed ? (
                <img
                  src={SITE_OWNER.portraitSrc || "./Asset/breakdown/first-frame.svg"}
                  alt="First frame ungraded log profile reference"
                  width={SITE_OWNER.portraitWidth || 1280}
                  height={SITE_OWNER.portraitHeight || 720}
                  loading="lazy"
                  className="breakdown-img--first"
                  onError={() => setFirstImgFailed(true)}
                />
              ) : (
                <div style={{ width: "100%", height: "100%", background: "#232127" }} />
              )}
            </div>

            <div className="breakdown-layer breakdown-layer--last" aria-hidden="true">
              {!lastImgFailed ? (
                <img
                  src={SITE_OWNER.portraitSrc || "./Asset/breakdown/last-frame.svg"}
                  alt=""
                  width={SITE_OWNER.portraitWidth || 1280}
                  height={SITE_OWNER.portraitHeight || 720}
                  loading="lazy"
                  className="breakdown-img--last"
                  onError={() => setLastImgFailed(true)}
                />
              ) : (
                <div style={{ width: "100%", height: "100%", background: "#1a1222" }} />
              )}
            </div>

            <span className="breakdown-tag breakdown-tag--first">FIRST FRAME</span>
            <span className="breakdown-tag breakdown-tag--last">LAST FRAME</span>

            <div className="breakdown-divider" aria-hidden="true">
              <span className="breakdown-handle">
                <MoveHorizontal size={18} />
              </span>
            </div>
          </div>

          <div className="breakdown-range-wrap">
            <label htmlFor="breakdown-slider" className="sr-only">
              Compare first frame and last frame
            </label>
            <input
              id="breakdown-slider"
              type="range"
              min={0}
              max={100}
              value={splitValue}
              aria-valuetext={`${splitValue}% first frame, ${100 - splitValue}% last frame`}
              className="breakdown-range"
              onChange={(event) => {
                setHasDragged(true);
                setSplitValue(Number(event.currentTarget.value));
              }}
            />
            <div className="breakdown-range-labels">
              <span>First frame</span>
              <span>Last frame</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function App() {
  const [activeSection, setActiveSection] = useState("work");
  const [activeProject, setActiveProject] = useState(null);
  const openerRef = useRef(null);

  const openProject = useCallback((project, triggerEl) => {
    openerRef.current = triggerEl || document.activeElement;
    setActiveProject(project);
  }, []);

  const closeProject = useCallback(() => {
    setActiveProject(null);
  }, []);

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
          <Hero onOpenLatest={openProject} />
          <Ticker />
          <WorkArchive onOpenProject={openProject} />
          <ThreeSides />
          <ServicesBento onOpenProject={openProject} />
          <FilmBreakdown />
          <AboutSection />
          <DataPipelineSection />
          <AgentsRailSection onOpenProject={openProject} />
          <ProductSpotlightSection />
          <JourneySection onOpenProject={openProject} />
          <BuildingInPublicSection />
          <ContactSection onOpenProject={openProject} />
        </main>
        <FooterSection />
      </div>

      <WorkDialog project={activeProject} openerRef={openerRef} onClose={closeProject} />
    </MotionProvider>
  );
}

const rootEl = document.getElementById("root");
if (rootEl) {
  createRoot(rootEl).render(<App />);
}
