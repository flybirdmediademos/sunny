import { useEffect, useRef, useState } from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import {
  ArrowUp,
  ArrowUpRight,
  BoxSelect,
  ChevronDown,
  Database,
  Gauge,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Play,
  ScanLine,
  ShieldCheck,
} from "lucide-react";
import brandsData from "./data/brands.json";
import projectsData from "./data/projects.json";
import { Reveal, SITE_OWNER, useMotion } from "./shared.js";
import "./extras.css";

const PROCESS_STEPS = [
  {
    number: "01",
    title: "Understand the brief",
    description: "Align on the goal, creative direction, and feeling the final work needs to leave behind.",
  },
  {
    number: "02",
    title: "Structure the system",
    description: "Organize raw footage or raw data into a clean sequence, schema, and clear narrative.",
  },
  {
    number: "03",
    title: "Craft motion & rhythm",
    description: "Layer pacing, typography, sound design, and responsive movement where they serve the story.",
  },
  {
    number: "04",
    title: "Grade & polish",
    description: "Refine contrast, color mood, keyboard accessibility, and responsiveness across every screen.",
  },
  {
    number: "05",
    title: "Ship & verify",
    description: "Deliver finished cuts and production builds tested cleanly under real conditions.",
  },
];

const PIPELINE_STAGES = [
  {
    id: "ingest",
    name: "Ingest",
    tool: "Batch & Stream Collectors",
    summary: "Captures raw files, media metadata, and event feeds cleanly at the entry boundary.",
  },
  {
    id: "process",
    name: "Process",
    tool: "SQL & Python Transforms",
    summary: "Validates schemas, normalizes fields, and shapes raw inputs into dependable models.",
  },
  {
    id: "store",
    name: "Store",
    tool: "Columnar & Relational",
    summary: "Persists partitioned tables and clean artifacts structured for fast queries and lineage.",
  },
  {
    id: "serve",
    name: "Serve",
    tool: "Typed APIs & Views",
    summary: "Exposes low-latency outputs directly to dashboards, interactive sites, and downstream tools.",
  },
  {
    id: "orchestrate",
    name: "Orchestrate",
    tool: "DAG Scheduler",
    summary: "Coordinates dependencies, retries, and run status across every stage from one control plane.",
  },
];

const RAIL_CARDS = [
  ...projectsData.map((project, idx) => ({
    id: project.id,
    tag: `0${idx + 1} · ${project.category}`,
    title: project.title,
    description: project.description,
    meta: project.role,
    project,
  })),
  {
    id: "rail-timeline",
    tag: "04 · Workflow still",
    title: "Editing timeline frame",
    description: "Multi-track post-production layout pairing cut timing with audio wave balance.",
    meta: "Still · Editing",
    project: {
      id: "rail-timeline-still",
      type: "image",
      title: "Editing timeline frame",
      description: "Multi-track post-production preview illustrating layered video, motion, and audio tracks.",
      media: "./Asset/services/editing-preview.svg",
      image: "./Asset/services/editing-preview.svg",
      role: "Video Editor",
      year: "2026",
      category: "Workflow",
    },
  },
  {
    id: "rail-bezier",
    tag: "05 · Motion still",
    title: "Motion curve system",
    description: "Shared easing curve [0.22, 1, 0.36, 1] guiding scroll entrances and transitions.",
    meta: "Still · Motion",
    project: {
      id: "rail-bezier-still",
      type: "image",
      title: "Motion curve system",
      description: "Shared cubic-bezier easing curve guiding typography entrances and panel motion.",
      media: "./Asset/services/motion-preview.svg",
      image: "./Asset/services/motion-preview.svg",
      role: "Motion Designer",
      year: "2026",
      category: "Motion",
    },
  },
];

const PRODUCT_SPOTLIGHT = {
  kicker: "07 · Product spotlight · Concept",
  name: "PLATE SCAN",
  lead: "Concept illustration for fast camera-to-pipeline plate capture, detection lock, and structured logging.",
  caption: "Concept illustration — stylized CSS phone scan preview (real product screenshots pending).",
  features: [
    {
      icon: ScanLine,
      title: "Optical sweep pass",
      text: "Continuous scan beam isolating the target zone across live camera frames.",
    },
    {
      icon: BoxSelect,
      title: "Dual detection boxes",
      text: "Outer and inner target bounds tighten around characters as alignment stabilizes.",
    },
    {
      icon: Gauge,
      title: "Lock confidence rings",
      text: "Radial indicators reflect frame readiness and capture stability at a glance.",
    },
    {
      icon: Database,
      title: "Structured payload",
      text: "Formats recognized plate strings into clean records ready for storage and lookup.",
    },
    {
      icon: ShieldCheck,
      title: "Motion-aware loop",
      text: "Animation runs only while visible on screen with Motion enabled.",
    },
  ],
};

const JOURNEY_ROWS = [
  {
    id: "video-cuts",
    title: "Video Editing & Narrative Cuts",
    focus: "Pacing · Rhythm · Post-production",
    summary:
      "Shaping raw footage into cohesive widescreen films and tight short-form reels with clear emotional beats.",
  },
  {
    id: "motion-systems",
    title: "Motion Graphics & Kinetic Type",
    focus: "Typography · Keyframes · Visual rhythm",
    summary:
      "Designing expressive title sequences, transitions, and motion-led visual accents built frame by frame.",
  },
  {
    id: "color-finishing",
    title: "Color Grading & Finishing",
    focus: "Contrast · Mood · DaVinci Resolve",
    summary:
      "Balancing skin tones, highlight roll-off, and warm-to-cool mood treatments across edits and stills.",
  },
  {
    id: "web-data-craft",
    title: "Web Design & Data Flows",
    focus: "Interactive UI · Structured Systems",
    summary:
      "Building semantic, accessible interfaces alongside structured ingestion, transform, and serving workflows.",
  },
];

const MILESTONES = [
  {
    id: "milestone-wide",
    title: "Widescreen cut · 16:9",
    meta: "Cinematic edits · 30 sec",
    project: projectsData[0],
  },
  {
    id: "milestone-reel-1",
    title: "Vertical reel · 01",
    meta: "Social reels · 38 sec",
    project: projectsData[1],
  },
  {
    id: "milestone-reel-2",
    title: "Vertical reel · 02",
    meta: "Social reels · 22 sec",
    project: projectsData[2],
  },
  {
    id: "milestone-grade",
    title: "Log-to-graded color study",
    meta: "Color grading · Still comparison",
    project: {
      id: "milestone-grade-still",
      type: "image",
      title: "Log-to-graded color study",
      description: "Final coral-and-lilac studio grade pass paired against the ungraded log base frame.",
      media: "./Asset/portrait.jpg",
      image: "./Asset/portrait.jpg",
      role: "Colorist",
      year: "2026",
      category: "Color grading",
    },
  },
];

const PUBLIC_WORDS_GRAD = ["BUILD IN PUBLIC", "FRAME BY FRAME", "SYSTEMS & STORY", "MOTION IN SYNC"];
const PUBLIC_WORDS_OUTLINE = ["RAW FOOTAGE", "CLEAN PIPELINES", "DESIGN THAT MOVES", "REAL HTML"];

export function AboutSection() {
  const { canAnimate } = useMotion();
  const processRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: processRef,
    offset: ["start 0.82", "end 0.58"],
  });

  return (
    <section id="about" className="about-section section-pad container" aria-labelledby="about-heading">
      <div className="about-top-grid">
        <Reveal>
          <p className="section-kicker">05 · About</p>
          <h2 id="about-heading" className="section-title">
            BEHIND EVERY FRAME,
            <br />
            <span className="serif-accent">a system that holds.</span>
          </h2>
          <div className="about-bio">
            <p>
              I&apos;m {SITE_OWNER.fullName} — a Video Editor, Motion Graphics Designer, and creative technologist based in{" "}
              {SITE_OWNER.country}.
            </p>
            <p>
              Whether shaping raw footage into a tight narrative cut or designing structured interfaces and data flows,
              I focus on clarity, pacing, and work that leaves a lasting impression.
            </p>
          </div>
        </Reveal>

        <Reveal className="about-panel" delay={0.08}>
          <p className="about-panel-label">Roles &amp; toolkit</p>
          <div className="about-tags" aria-label="Roles">
            {[...SITE_OWNER.roles, "Color Grading", "Visual Storytelling"].map((tag) => (
              <span key={tag} className="about-tag">
                {tag}
              </span>
            ))}
          </div>

          <div className="about-tools-row" aria-label="Core software">
            {brandsData.map((brand) => (
              <span key={brand.name} className="about-mini-tool">
                <img src={brand.file} alt="" width={22} height={22} loading="lazy" />
                <span>{brand.name}</span>
              </span>
            ))}
          </div>
        </Reveal>
      </div>

      <div className="about-bottom-grid">
        <div className="process-wrap" ref={processRef}>
          <div className="process-track" aria-hidden="true">
            <motion.div
              className="process-track-fill"
              style={canAnimate ? { scaleY: scrollYProgress } : { scaleY: 1 }}
            />
          </div>

          <ol className="process-list">
            {PROCESS_STEPS.map((step, index) => (
              <Reveal as="li" key={step.number} delay={index * 0.05} className="process-step">
                <span className="process-dot" aria-hidden="true" />
                <div className="process-step-head">
                  <span className="process-step-num">{step.number}</span>
                  <h3 className="process-step-title">{step.title}</h3>
                </div>
                <p className="process-step-desc">{step.description}</p>
              </Reveal>
            ))}
          </ol>
        </div>

        <Reveal className="quote-panel" delay={0.1}>
          <span className="quote-mark" aria-hidden="true">
            &ldquo;
          </span>
          <blockquote className="quote-text">
            Every cut, every line, and every frame should earn its place on screen — clear without clutter, kinetic
            without noise.
          </blockquote>
          <p className="quote-author">— {SITE_OWNER.fullName}</p>
        </Reveal>
      </div>
    </section>
  );
}

export function DataPipelineSection() {
  const { canAnimate } = useMotion();
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { amount: 0.25 });

  const [activeIndex, setActiveIndex] = useState(0);
  const [userStopped, setUserStopped] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);

  const shouldCycle = canAnimate && isInView && !userStopped && !hoverPaused && !focusPaused;

  useEffect(() => {
    if (!shouldCycle) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PIPELINE_STAGES.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [shouldCycle]);

  const selectStage = (idx) => {
    setUserStopped(true);
    setActiveIndex(idx);
  };

  const flowStages = PIPELINE_STAGES.slice(0, 4);
  const orchestrator = PIPELINE_STAGES[4];
  const isOrchestrating = activeIndex === 4;

  return (
    <section
      id="pipeline"
      ref={sectionRef}
      className="pipeline-section section-pad container"
      aria-labelledby="pipeline-heading"
    >
      <Reveal className="work-header">
        <div>
          <p className="section-kicker">06 · Architecture</p>
          <h2 id="pipeline-heading" className="section-title">
            DATA THAT <span className="serif-accent">flows.</span>
          </h2>
        </div>
        <p className="work-lead">
          Five coordinated stages from ingestion to serving — inspect any stage or pause the live cycle.
        </p>
      </Reveal>

      <div
        className="pipeline-layout"
        onMouseEnter={() => setHoverPaused(true)}
        onMouseLeave={() => setHoverPaused(false)}
        onFocus={() => setFocusPaused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setFocusPaused(false);
          }
        }}
      >
        <Reveal className="pipeline-card">
          <div className="pipeline-card-top">
            <span className="pipeline-status">
              STAGE 0{activeIndex + 1} / 05 · {PIPELINE_STAGES[activeIndex].name.toUpperCase()}
            </span>
            {userStopped && canAnimate && (
              <button
                type="button"
                className="pipeline-resume-btn"
                onClick={() => setUserStopped(false)}
              >
                Resume auto-cycle
              </button>
            )}
          </div>

          <button
            type="button"
            className={`orchestrator-bar${isOrchestrating ? " is-active" : ""}`}
            aria-pressed={isOrchestrating}
            onClick={() => selectStage(4)}
          >
            <span className="orchestrator-title">{orchestrator.name}</span>
            <span className="orchestrator-tool">{orchestrator.tool}</span>
          </button>

          <div
            className={`pipeline-drops${isOrchestrating ? " is-orchestrating" : ""}`}
            aria-hidden="true"
          >
            <div className="pipeline-drop-cell" />
            {flowStages.map((stage) => (
              <div key={stage.id} className="pipeline-drop-cell">
                <span className="pipeline-drop-line" />
              </div>
            ))}
          </div>

          <div className="pipeline-flow-row">
            <div className="pipeline-sources">
              <span>Sources</span>
            </div>

            {flowStages.map((stage, idx) => (
              <div key={stage.id} style={{ display: "contents" }}>
                <div className="pipeline-link" aria-hidden="true">
                  {canAnimate && <span className="pipeline-packet" />}
                </div>
                <button
                  type="button"
                  className={`pipeline-stage-box${activeIndex === idx ? " is-active" : ""}`}
                  aria-pressed={activeIndex === idx}
                  onClick={() => selectStage(idx)}
                >
                  <span className="pipeline-stage-name">{stage.name}</span>
                  <span className="pipeline-stage-tool">{stage.tool}</span>
                </button>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal className="pipeline-accordion" delay={0.08}>
          {PIPELINE_STAGES.map((stage, idx) => {
            const open = activeIndex === idx;
            const panelId = `pipeline-panel-${stage.id}`;
            return (
              <div key={stage.id} className={`accordion-item${open ? " is-active" : ""}`}>
                <button
                  type="button"
                  className="accordion-trigger"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => selectStage(idx)}
                >
                  <span className="accordion-trigger-left">
                    <span className="accordion-title">{stage.name}</span>
                    <span className="accordion-tool-pill">{stage.tool}</span>
                  </span>
                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    style={{
                      transform: open ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  />
                </button>
                {open && (
                  <div id={panelId} className="accordion-body">
                    {stage.summary}
                  </div>
                )}
              </div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}

export function AgentsRailSection({ onOpenProject }) {
  const { canAnimate } = useMotion();
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);

  const [isWide, setIsWide] = useState(() => {
    if (typeof window === "undefined") return true;
    return window.innerWidth >= 900;
  });
  const [overflowPx, setOverflowPx] = useState(0);

  useEffect(() => {
    const updateMetrics = () => {
      setIsWide(window.innerWidth >= 900);
      if (viewportRef.current && trackRef.current) {
        const extra = Math.max(0, trackRef.current.scrollWidth - viewportRef.current.clientWidth);
        setOverflowPx(extra);
      }
    };
    updateMetrics();
    window.addEventListener("resize", updateMetrics, { passive: true });
    return () => window.removeEventListener("resize", updateMetrics);
  }, []);

  const isPinned = canAnimate && isWide && overflowPx > 24;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const trackX = useTransform(scrollYProgress, [0, 1], [0, -overflowPx]);

  return (
    <section
      id="agents"
      ref={sectionRef}
      className={`agents-rail-section${isPinned ? " is-pinned" : ""}`}
      style={isPinned ? { minHeight: `calc(100svh + ${overflowPx}px)` } : undefined}
      aria-labelledby="agents-heading"
    >
      <div className="agents-sticky">
        <div className="container">
          <Reveal className="work-header" style={{ marginBottom: 0 }}>
            <div>
              <p className="section-kicker">06B · Studio &amp; workflow reel</p>
              <h2 id="agents-heading" className="section-title">
                MOVING <span className="serif-accent">cards.</span>
              </h2>
            </div>
            <p className="work-lead">
              Scroll sideways on desktop or swipe on touch — open any card to inspect the cut or system frame.
            </p>
          </Reveal>

          <div ref={viewportRef} className={`agents-viewport${isPinned ? "" : " is-native"}`}>
            <motion.div
              ref={trackRef}
              className="agents-track"
              style={isPinned ? { x: trackX } : undefined}
            >
              {RAIL_CARDS.map((card) => (
                <article key={card.id} className="agent-card">
                  <button
                    type="button"
                    className="agent-card-btn"
                    onClick={(event) => onOpenProject(card.project, event.currentTarget)}
                  >
                    <div className="agent-card-top">
                      <span>{card.tag}</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="agent-card-title">{card.title}</h3>
                      <p className="agent-card-desc" style={{ marginTop: "8px" }}>
                        {card.description}
                      </p>
                    </div>
                    <div className="agent-card-foot">
                      <span>{card.meta}</span>
                      <span>Preview</span>
                    </div>
                  </button>
                </article>
              ))}

              <article className="agent-card agent-card--collection">
                <a className="agent-card-btn" href="#work" style={{ textDecoration: "none" }}>
                  <div className="agent-card-top">
                    <span>Archive</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="agent-card-title">Full collection</h3>
                    <p className="agent-card-desc" style={{ marginTop: "8px" }}>
                      Jump back to the searchable archive to filter and open every supplied work.
                    </p>
                  </div>
                  <div className="agent-card-foot">
                    <span>All projects</span>
                    <span>Jump to archive</span>
                  </div>
                </a>
              </article>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ProductSpotlightSection() {
  const { canAnimate } = useMotion();
  const phoneRef = useRef(null);
  const phoneInView = useInView(phoneRef, { amount: 0.35 });
  const isScanning = canAnimate && phoneInView;

  return (
    <section id="product" className="spotlight-section section-pad container" aria-labelledby="spotlight-heading">
      <div className="spotlight-grid">
        <Reveal>
          <p className="section-kicker">{PRODUCT_SPOTLIGHT.kicker}</p>
          <h2 id="spotlight-heading" className="spotlight-name grad-text">
            {PRODUCT_SPOTLIGHT.name}
          </h2>
          <p className="spotlight-lead">{PRODUCT_SPOTLIGHT.lead}</p>

          <ul className="spotlight-features">
            {PRODUCT_SPOTLIGHT.features.map((feat) => {
              const Icon = feat.icon;
              return (
                <li key={feat.title} className="spotlight-feature">
                  <span className="spotlight-feature-icon" aria-hidden="true">
                    <Icon size={18} strokeWidth={1.8} />
                  </span>
                  <div>
                    <h3>{feat.title}</h3>
                    <p>{feat.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </Reveal>

        <Reveal className="spotlight-device-col" delay={0.1}>
          <div
            ref={phoneRef}
            className={`phone-frame${isScanning ? " is-scanning" : ""}`}
            role="img"
            aria-label="Concept phone illustration scanning a sample plate with detection boxes and progress rings"
          >
            <div className="phone-notch" aria-hidden="true" />
            <div className="phone-screen" aria-hidden="true">
              <div className="phone-hud-top">
                <span>SCANNER // CONCEPT</span>
                <span>{isScanning ? "LOCKING" : "PAUSED"}</span>
              </div>

              <div className="plate-target">
                <div className="detect-box" />
                <div className="detect-box detect-box--inner" />
                <div className="plate-box">IND · 26 · SNY</div>
              </div>

              <div className="scan-beam" />

              <div className="scan-rings">
                <div className="scan-ring-item">
                  <svg className="scan-ring-svg" viewBox="0 0 44 44">
                    <circle className="scan-ring-track" cx="22" cy="22" r="18" />
                    <circle className="scan-ring-fill" cx="22" cy="22" r="18" />
                  </svg>
                  <span>FOCUS</span>
                </div>
                <div className="scan-ring-item">
                  <svg className="scan-ring-svg" viewBox="0 0 44 44">
                    <circle className="scan-ring-track" cx="22" cy="22" r="18" />
                    <circle className="scan-ring-fill scan-ring-fill--lime" cx="22" cy="22" r="18" />
                  </svg>
                  <span>PARSE</span>
                </div>
              </div>
            </div>
          </div>

          <p className="spotlight-caption">{PRODUCT_SPOTLIGHT.caption}</p>
        </Reveal>
      </div>
    </section>
  );
}

export function JourneySection({ onOpenProject }) {
  const [openId, setOpenId] = useState(JOURNEY_ROWS[0].id);

  return (
    <section id="journey" className="journey-section section-pad container" aria-labelledby="journey-heading">
      <Reveal className="work-header">
        <div>
          <p className="section-kicker">08 · Practice &amp; focus</p>
          <h2 id="journey-heading" className="section-title">
            CURRENT <span className="serif-accent">journey.</span>
          </h2>
        </div>
        <p className="work-lead">
          Active creative and technical focus areas alongside the cuts and studies that define the reel.
        </p>
      </Reveal>

      <div className="journey-grid">
        <Reveal className="journey-accordion">
          {JOURNEY_ROWS.map((row) => {
            const isOpen = openId === row.id;
            const panelId = `journey-panel-${row.id}`;
            return (
              <div key={row.id} className={`accordion-item${isOpen ? " is-active" : ""}`}>
                <button
                  type="button"
                  className="accordion-trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId(isOpen ? "" : row.id)}
                >
                  <span className="accordion-trigger-left">
                    <span className="accordion-title">{row.title}</span>
                    <span className="accordion-tool-pill">{row.focus}</span>
                  </span>
                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    style={{
                      transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  />
                </button>
                {isOpen && (
                  <div id={panelId} className="accordion-body">
                    {row.summary}
                  </div>
                )}
              </div>
            );
          })}
        </Reveal>

        <Reveal className="milestones-panel" delay={0.08}>
          <h3 className="milestones-title">
            Little wins. <span className="serif-accent">Big meaning.</span>
          </h3>
          <ul className="milestones-list">
            {MILESTONES.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="milestone-btn"
                  onClick={(event) => onOpenProject(item.project, event.currentTarget)}
                >
                  <span>
                    <span className="milestone-name">{item.title}</span>
                    <span className="milestone-meta">{item.meta}</span>
                  </span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

function VelocityMarqueeRow({ words, outline = false, baseVelocity = -40 }) {
  const { canAnimate } = useMotion();
  const trackRef = useRef(null);
  const baseX = useMotionValue(0);
  const directionRef = useRef(1);

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 320 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 4], { clamp: false });

  useAnimationFrame((_, delta) => {
    if (!canAnimate || !trackRef.current) return;
    const halfWidth = trackRef.current.scrollWidth / 2;
    if (!halfWidth) return;

    const vf = velocityFactor.get();
    if (vf < 0) {
      directionRef.current = -1;
    } else if (vf > 0) {
      directionRef.current = 1;
    }

    let moveBy = directionRef.current * baseVelocity * (delta / 1000);
    moveBy += directionRef.current * moveBy * Math.min(3.5, Math.abs(vf));

    let next = baseX.get() + moveBy;
    if (next <= -halfWidth) next += halfWidth;
    if (next > 0) next -= halfWidth;
    baseX.set(next);
  });

  return (
    <div className="velocity-row">
      <motion.div
        ref={trackRef}
        className="velocity-track"
        style={canAnimate ? { x: baseX } : undefined}
      >
        {[0, 1].map((copy) => (
          <div
            key={copy}
            style={{ display: "flex", alignItems: "center", gap: "28px" }}
            aria-hidden={copy === 1 ? "true" : undefined}
          >
            {words.map((word) => (
              <span
                key={`${copy}-${word}`}
                className={`velocity-word ${outline ? "velocity-word--outline" : "grad-text"}`}
              >
                {word} ✦
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

export function BuildingInPublicSection() {
  const followHref = SITE_OWNER.instagram
    ? `https://instagram.com/${SITE_OWNER.instagram.replace(/^@/, "")}`
    : SITE_OWNER.whatsappHref;
  const followLabel = SITE_OWNER.instagram ? `Follow ${SITE_OWNER.instagram}` : "Connect on WhatsApp";

  return (
    <section id="public" className="public-section" aria-labelledby="public-heading">
      <div className="container">
        <p id="public-heading" className="section-kicker">
          09 · Building in public
        </p>
      </div>

      <div className="velocity-marquee-wrap" aria-hidden="true">
        <VelocityMarqueeRow words={PUBLIC_WORDS_GRAD} baseVelocity={-42} />
        <VelocityMarqueeRow words={PUBLIC_WORDS_OUTLINE} outline baseVelocity={36} />
      </div>

      <div className="container public-foot">
        <p className="public-copy">
          Sharing edits, motion experiments, and interface builds as they evolve — scroll speed shifts the rhythm.
        </p>
        <a className="follow-btn" href={followHref} target="_blank" rel="noreferrer">
          {followLabel}
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

export function ContactSection({ onOpenProject }) {
  const [name, setName] = useState("");
  const [projectType, setProjectType] = useState("Video editing");
  const [message, setMessage] = useState("");
  const [draftUrl, setDraftUrl] = useState("");

  const latestBuild = projectsData[0];

  const handleSubmit = (event) => {
    event.preventDefault();
    const text = [
      `Hi Sunny, I'd like to talk about a ${projectType} project.`,
      `Name: ${name.trim()}`,
      `Project type: ${projectType}`,
      `Message: ${message.trim()}`,
    ].join("\n");

    const url = `${SITE_OWNER.whatsappHref}?text=${encodeURIComponent(text)}`;
    setDraftUrl(url);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <section id="contact" className="contact-section section-pad container" aria-labelledby="contact-heading">
      <div className="contact-grid">
        <Reveal>
          <p className="section-kicker">10 · Start a conversation</p>
          <h2 id="contact-heading" className="section-title">
            LET&apos;S WORK <span className="serif-accent">together.</span>
          </h2>
          <p className="work-lead" style={{ marginTop: "14px" }}>
            Open for video editing, motion graphics, color grading, and interactive web builds. Reach out directly or
            prepare a WhatsApp draft on the right.
          </p>

          <div className="contact-links">
            {SITE_OWNER.email && (
              <a className="contact-link-card" href={`mailto:${SITE_OWNER.email}`}>
                <span className="contact-link-left">
                  <Mail size={18} color="#ff7a59" aria-hidden="true" />
                  <span>
                    <span className="contact-link-label">Email</span>
                    <span className="contact-link-val">{SITE_OWNER.email}</span>
                  </span>
                </span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            )}

            {SITE_OWNER.instagram && (
              <a
                className="contact-link-card"
                href={`https://instagram.com/${SITE_OWNER.instagram.replace(/^@/, "")}`}
                target="_blank"
                rel="noreferrer"
              >
                <span className="contact-link-left">
                  <Instagram size={18} color="#ffb38a" aria-hidden="true" />
                  <span>
                    <span className="contact-link-label">Instagram</span>
                    <span className="contact-link-val">{SITE_OWNER.instagram}</span>
                  </span>
                </span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            )}

            <a className="contact-link-card" href={SITE_OWNER.phoneHref}>
              <span className="contact-link-left">
                <Phone size={18} color="#ff7a59" aria-hidden="true" />
                <span>
                  <span className="contact-link-label">Phone</span>
                  <span className="contact-link-val">{SITE_OWNER.phoneDisplay}</span>
                </span>
              </span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>

            <a className="contact-link-card" href={SITE_OWNER.whatsappHref} target="_blank" rel="noreferrer">
              <span className="contact-link-left">
                <MessageCircle size={18} color="#d7ff3a" aria-hidden="true" />
                <span>
                  <span className="contact-link-label">WhatsApp</span>
                  <span className="contact-link-val">Direct message · {SITE_OWNER.phoneDisplay}</span>
                </span>
              </span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>

            <div className="contact-link-card">
              <span className="contact-link-left">
                <MapPin size={18} color="#b9a3ff" aria-hidden="true" />
                <span>
                  <span className="contact-link-label">Location</span>
                  <span className="contact-link-val">
                    {SITE_OWNER.city ? `${SITE_OWNER.city}, ${SITE_OWNER.country}` : `${SITE_OWNER.country} · Available worldwide`}
                  </span>
                </span>
              </span>
            </div>
          </div>

          {latestBuild && (
            <button
              type="button"
              className="latest-build-card"
              onClick={(event) => onOpenProject(latestBuild, event.currentTarget)}
            >
              <div>
                <span className="contact-link-label">Latest build reel</span>
                <strong className="contact-link-val" style={{ fontSize: "1.05rem" }}>
                  {latestBuild.title} · {latestBuild.format} ({latestBuild.duration})
                </strong>
              </div>
              <span className="work-play-pill" aria-hidden="true">
                <Play size={14} fill="currentColor" />
              </span>
            </button>
          )}
        </Reveal>

        <Reveal delay={0.08}>
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="contact-form-head">
              <span>WHATSAPP DRAFT</span>
              <span>{SITE_OWNER.phoneDisplay}</span>
            </div>

            <label className="form-field">
              <span>Your name</span>
              <input
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Your name"
                value={name}
                onChange={(event) => setName(event.currentTarget.value)}
                required
              />
            </label>

            <label className="form-field">
              <span>Project type</span>
              <select
                name="type"
                value={projectType}
                onChange={(event) => setProjectType(event.currentTarget.value)}
                required
              >
                <option value="Video editing">Video editing</option>
                <option value="Motion graphics">Motion graphics</option>
                <option value="Color grading">Color grading</option>
                <option value="Web design">Web design</option>
                <option value="Data engineering">Data engineering</option>
              </select>
            </label>

            <label className="form-field">
              <span>Message</span>
              <textarea
                name="message"
                placeholder="Share a quick note about your timeline or idea..."
                value={message}
                onChange={(event) => setMessage(event.currentTarget.value)}
                required
              />
            </label>

            <button type="submit" className="contact-submit">
              Open WhatsApp draft <ArrowUpRight size={17} aria-hidden="true" />
            </button>

            <p className="contact-disclaimer">
              This form opens a pre-written WhatsApp draft for {SITE_OWNER.phoneDisplay} in a new tab — it does not send
              anything automatically.
            </p>

            {draftUrl && (
              <div className="contact-draft-status" role="status">
                WhatsApp draft prepared.{" "}
                <a href={draftUrl} target="_blank" rel="noreferrer">
                  Open draft link
                </a>
              </div>
            )}
          </form>
        </Reveal>
      </div>
    </section>
  );
}

export function FooterSection() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <a className="wordmark" href="#top" aria-label={`${SITE_OWNER.wordmark} — back to top`}>
            {SITE_OWNER.wordmark}
            <sup>®</sup>
          </a>
          <p className="footer-signoff">
            I engineer systems. I design experiences. — {SITE_OWNER.fullName}.
          </p>
        </div>

        <div className="footer-icons" aria-label="Direct links">
          {SITE_OWNER.email && (
            <a className="footer-icon-link" href={`mailto:${SITE_OWNER.email}`} aria-label="Email Sunny">
              <Mail size={18} aria-hidden="true" />
            </a>
          )}
          {SITE_OWNER.instagram && (
            <a
              className="footer-icon-link"
              href={`https://instagram.com/${SITE_OWNER.instagram.replace(/^@/, "")}`}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
            >
              <Instagram size={18} aria-hidden="true" />
            </a>
          )}
          <a className="footer-icon-link" href={SITE_OWNER.phoneHref} aria-label={`Call ${SITE_OWNER.phoneDisplay}`}>
            <Phone size={18} aria-hidden="true" />
          </a>
          <a
            className="footer-icon-link"
            href={SITE_OWNER.whatsappHref}
            target="_blank"
            rel="noreferrer"
            aria-label="Message Sunny on WhatsApp"
          >
            <MessageCircle size={18} aria-hidden="true" />
          </a>
          <a className="footer-icon-link" href="#top" aria-label="Back to top">
            <ArrowUp size={18} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
