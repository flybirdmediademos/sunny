import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Clapperboard,
  Film,
  Layers,
  Menu,
  MousePointer2,
  Palette,
  Play,
  Smartphone,
  Sparkles,
  Video,
  X,
  type LucideIcon,
} from "lucide-react";
import portraitAsset from "../assets/sunny-portrait.jpg.asset.json";
import { createFileRoute } from "@tanstack/react-router";

const filters = [
  "All projects",
  "Cinematic edits",
  "Motion graphics",
  "Social reels",
  "Commercial videos",
  "Color grading",
  "Creative designs",
] as const;

type PortfolioFilter = (typeof filters)[number];
type ProjectCategory = Exclude<PortfolioFilter, "All projects">;

type VideoProject = {
  id: string;
  title: string;
  category: ProjectCategory;
  format: "16:9" | "9:16";
  ratio: "16 / 9" | "9 / 16";
  duration: string;
  kind: "wide" | "portrait";
  index: string;
  note: string;
};

const projects: VideoProject[] = [
  {
    id: "1SygcwhQL68gBLaUenrK0k8a9OOVfgX6y",
    title: "Widescreen cut",
    category: "Cinematic edits",
    format: "16:9",
    ratio: "16 / 9",
    duration: "30 sec",
    kind: "wide",
    index: "01",
    note: "Original landscape video · opens in Drive preview",
  },
  {
    id: "1zi59W-Tnqamz_qi9L_UD3ua6TACEjKiR",
    title: "Vertical reel · 01",
    category: "Social reels",
    format: "9:16",
    ratio: "9 / 16",
    duration: "38 sec",
    kind: "portrait",
    index: "02",
    note: "Original vertical video · opens in Drive preview",
  },
  {
    id: "1v2kqjzeD9FW9gBKQ4OaWgqpS9TOGrYoT",
    title: "Vertical reel · 02",
    category: "Social reels",
    format: "9:16",
    ratio: "9 / 16",
    duration: "22 sec",
    kind: "portrait",
    index: "03",
    note: "Original vertical video · opens in Drive preview",
  },
];

const services: { title: string; description: string; icon: LucideIcon; number: string }[] = [
  {
    title: "Professional video editing",
    description: "Raw footage shaped into polished, engaging stories with seamless transitions and a clear point of view.",
    icon: Video,
    number: "01",
  },
  {
    title: "Motion graphics",
    description: "Dynamic typography, visual effects and motion-led design that make an idea impossible to miss.",
    icon: Layers,
    number: "02",
  },
  {
    title: "Cinematic storytelling",
    description: "Thoughtful sequencing, pacing and emotion — bringing every frame together into a story that connects.",
    icon: Clapperboard,
    number: "03",
  },
  {
    title: "Color grading",
    description: "Mood, depth and consistency shaped through considered cinematic color treatments.",
    icon: Palette,
    number: "04",
  },
  {
    title: "Social media content",
    description: "Scroll-stopping short-form videos, Instagram Reels and promotional content made for digital audiences.",
    icon: Smartphone,
    number: "05",
  },
  {
    title: "Creative visual design",
    description: "Professional thumbnails and digital creatives with a strong visual idea at their center.",
    icon: Sparkles,
    number: "06",
  },
];

const tools = [
  { name: "Adobe Photoshop", code: "Ps", purpose: "Image craft & compositing", className: "tool-photoshop" },
  { name: "Adobe Premiere Pro", code: "Pr", purpose: "Video editing & storytelling", className: "tool-premiere" },
  { name: "Adobe After Effects", code: "Ae", purpose: "Motion design & visual effects", className: "tool-after-effects" },
  { name: "Adobe Audition", code: "Au", purpose: "Audio cleanup & sound", className: "tool-audition" },
  { name: "DaVinci Resolve Studio", code: "D", purpose: "Color grading & finishing", className: "tool-resolve" },
];

const workflow = [
  { number: "01", title: "Understand the vision", description: "Align on the brief, creative direction and feeling the final piece should leave behind." },
  { number: "02", title: "Craft the story", description: "Organize the footage, find the rhythm and shape a clear visual narrative." },
  { number: "03", title: "Enhance the visuals", description: "Bring in motion, transitions, sound design and cinematic color where they serve the story." },
  { number: "04", title: "Deliver the experience", description: "Polish the details, refine the final cut and deliver work ready to be shared." },
];

const navigation = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Showreel", href: "#showreel" },
  { label: "Portfolio", href: "#work" },
  { label: "Services", href: "#services" },
  { label: "Tools", href: "#tools" },
  { label: "Contact", href: "#contact" },
];

const personStructuredData = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Nerella Ramakrishna Sunny",
  alternateName: "Sunny",
  jobTitle: "Video Editor and Motion Graphics Designer",
  telephone: "+916309424036",
  description: "Video editing, cinematic storytelling, motion graphics and color grading by Sunny.",
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SUNNY — Video Editor & Motion Graphics Designer" },
      {
        name: "description",
        content: "Turning raw footage into cinematic stories. Explore Sunny’s video editing, motion graphics and color grading work.",
      },
      { property: "og:title", content: "SUNNY — Cinematic Stories in Motion" },
      {
        property: "og:description",
        content: "Video editing, motion graphics and color grading by Sunny.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<PortfolioFilter>("All projects");
  const [activeVideo, setActiveVideo] = useState<VideoProject | null>(null);
  const [gradeValue, setGradeValue] = useState(52);
  const [marqueePaused, setMarqueePaused] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const visibleProjects = projects.filter(
    (project) => activeFilter === "All projects" || project.category === activeFilter,
  );
  const gradeStyle = { "--grade-reveal": `${gradeValue}%` } as CSSProperties;

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    setMarqueePaused(prefersReducedMotion.matches);
    const duration = prefersReducedMotion.matches ? 80 : 760;
    const timer = window.setTimeout(() => setIsLoaded(true), duration);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            currentObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -48px 0px" },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    document.body.classList.add("custom-cursor-ready");
    const onPointerMove = (event: PointerEvent) => {
      document.documentElement.style.setProperty("--cursor-x", `${event.clientX}px`);
      document.documentElement.style.setProperty("--cursor-y", `${event.clientY}px`);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      document.body.classList.remove("custom-cursor-ready");
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  useEffect(() => {
    if (!activeVideo) return;
    closeButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveVideo(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeVideo]);

  const openVideo = (video: VideoProject) => setActiveVideo(video);

  const handleInquiry = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();
    const service = String(formData.get("service") ?? "").trim();
    const details = String(formData.get("details") ?? "").trim();
    const message = [
      "Hi Sunny, I’d like to discuss a creative project.",
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Service: ${service}`,
      `Project details: ${details}`,
    ].join("\n");
    window.open(`https://wa.me/916309424036?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personStructuredData }} />
      <div className="site-shell" id="home">
        <header className={`site-header${isScrolled ? " is-scrolled" : ""}`}>
          <div className="header-inner site-container">
            <a className="wordmark" href="#home" aria-label="Sunny — home">
              <span className="wordmark-mark">S</span>
              <span>SUNNY<span className="wordmark-period">.</span></span>
            </a>
            <nav className="desktop-nav" aria-label="Primary navigation">
              {navigation.map((item) => (
                <a key={item.label} href={item.href}>{item.label}</a>
              ))}
            </nav>
            <a className="header-cta" href="https://wa.me/916309424036" target="_blank" rel="noreferrer">
              Let’s talk <ArrowUpRight aria-hidden="true" size={15} />
            </a>
            <button
              className="mobile-menu-toggle"
              type="button"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMobileMenuOpen((open) => !open)}
            >
              {mobileMenuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
            </button>
          </div>
          {mobileMenuOpen && (
            <nav className="mobile-nav" id="mobile-navigation" aria-label="Mobile navigation">
              {navigation.map((item) => (
                <a key={item.label} href={item.href} onClick={() => setMobileMenuOpen(false)}>{item.label}</a>
              ))}
              <a className="mobile-talk-link" href="https://wa.me/916309424036" target="_blank" rel="noreferrer">
                Let’s talk <ArrowUpRight aria-hidden="true" size={16} />
              </a>
            </nav>
          )}
        </header>

        <main>
          <section className="hero-section site-container" aria-labelledby="hero-title">
            <div className="hero-copy">
              <p className="eyebrow hero-eyebrow"><span className="availability-dot" /> Available for creative projects</p>
              <p className="hero-name">Nerella Ramakrishna <span>Sunny</span></p>
              <h1 id="hero-title">Turning raw footage into <em>cinematic stories.</em></h1>
              <p className="hero-role">Video Editor <span>×</span> Motion Graphics Designer</p>
              <p className="hero-description">
                Transforming ideas into visual stories through thoughtful editing, dynamic motion and cinematic color.
              </p>
              <div className="hero-actions">
                <a className="button button-primary" href="#work">Explore my work <ArrowRight size={17} aria-hidden="true" /></a>
                <button className="button button-quiet" type="button" onClick={() => openVideo(projects[0]!)}>
                  <span className="play-ring"><Play size={11} fill="currentColor" aria-hidden="true" /></span> Watch showreel
                </button>
              </div>
              <div className="hero-footnote">
                <span>Based in India · Available worldwide</span>
                <a href="#about">Scroll to explore <ArrowDown size={14} aria-hidden="true" /></a>
              </div>
            </div>

            <div className="hero-visual" aria-label="Portrait of Sunny">
              <div className="portrait-glow" />
              <div className="portrait-orbit portrait-orbit-one" />
              <div className="portrait-orbit portrait-orbit-two" />
              <div className="portrait-frame">
                <img
                  src={portraitAsset.url}
                  alt="Sunny standing on a beach at sunset"
                  width={1296}
                  height={1944}
                  fetchPriority="high"
                  className="hero-portrait"
                />
                <div className="portrait-edge-shade" />
                <span className="portrait-index">01 <i /> VISUAL STORYTELLER</span>
                <span className="portrait-caption">EDIT <b>·</b> GRADE <b>·</b> MOTION</span>
              </div>
              <div className="floating-frame-note"><span className="note-crosshair">+</span><span>Frame<br />by frame</span></div>
              <div className="floating-timecode"><span>REC</span> 00:01:24:08</div>
            </div>

            <a className="hero-scroll-cue" href="#about" aria-label="Scroll to about Sunny">
              <span className="scroll-line" /><ArrowDown size={14} aria-hidden="true" />
            </a>
          </section>

          <section className={`marquee-section${marqueePaused ? " is-paused" : ""}`} aria-label="Creative specialties">
            <div className="marquee-window">
              <div className="marquee-track" aria-hidden="true">
                {[0, 1].map((copy) => (
                  <div className="marquee-group" key={copy}>
                    <span>Video editing</span><i>✦</i><span>Motion graphics</span><i>✦</i>
                    <span>Cinematic storytelling</span><i>✦</i><span>Color grading</span><i>✦</i>
                    <span>Visual creativity</span><i>✦</i>
                  </div>
                ))}
              </div>
            </div>
            <button className="marquee-toggle" type="button" onClick={() => setMarqueePaused((paused) => !paused)}>
              {marqueePaused ? "Play marquee" : "Pause marquee"}
            </button>
          </section>

          <section className="about-section section-pad site-container" id="about" data-reveal>
            <div className="about-copy">
              <p className="eyebrow section-eyebrow"><span>01</span> A little about me</p>
              <h2 className="section-title">Behind every frame, <em>there’s a story.</em></h2>
              <div className="about-body">
                <p>I’m Nerella Ramakrishna Sunny, a passionate Video Editor and Motion Graphics Designer focused on transforming raw footage into meaningful visual experiences.</p>
                <p>From seamless transitions and engaging storytelling to dynamic motion graphics and cinematic color grading, I bring creativity and precision to every project.</p>
                <p>My goal is to create visuals that don’t just look good — they connect with audiences and leave a lasting impression.</p>
              </div>
              <a className="text-link" href="#services">Explore what I create <ArrowUpRight size={16} aria-hidden="true" /></a>
            </div>
            <div className="about-visual">
              <div className="about-photo-wrap">
                <img src={portraitAsset.url} alt="Sunny by the shore" width={1296} height={1944} loading="lazy" />
                <div className="about-photo-overlay" />
                <span className="about-photo-label">THE PERSON<br />BEHIND THE CUT</span>
              </div>
              <div className="timeline-card" aria-hidden="true">
                <div className="timeline-card-head"><span>SEQUENCE_01</span><span>24 FPS</span></div>
                <div className="timeline-ruler"><i /><i /><i /><i /><i /><i /><i /></div>
                <div className="timeline-lanes"><span /><span /><span /></div>
                <div className="timeline-playhead" />
              </div>
              <div className="about-visual-index">N° 01 <span>CREATIVE PRACTICE</span></div>
            </div>
          </section>

          <section className="showreel-section section-pad" id="showreel" data-reveal>
            <div className="site-container">
              <div className="section-heading-row">
                <div>
                  <p className="eyebrow section-eyebrow"><span>02</span> The moving picture</p>
                  <h2 className="section-title">Creativity <em>in motion.</em></h2>
                </div>
                <p className="section-side-copy">A glimpse into visual storytelling, considered rhythm and a little bit of magic between the frames.</p>
              </div>
              <button
                className="showreel-poster"
                type="button"
                onClick={() => openVideo(projects[0]!)}
                aria-label="Play Sunny’s widescreen showreel"
              >
                <span className="poster-grid" aria-hidden="true" />
                <span className="poster-kicker"><span className="availability-dot" /> SHOWREEL · 2026</span>
                <span className="poster-title">SUNNY<span> / VISUAL STORIES</span></span>
                <span className="poster-subtitle">A considered cut. A feeling that stays.</span>
                <span className="poster-play"><Play size={18} fill="currentColor" aria-hidden="true" /></span>
                <span className="poster-bottom"><span>WIDESCREEN CUT · ORIGINAL DRIVE PREVIEW</span><span>16:9 <i>↗</i></span></span>
                <span className="poster-scanline" aria-hidden="true" />
              </button>
              <div className="showreel-caption"><span>01 / SHOWREEL</span><span>Use the play button to open the original video.</span><span>30 SEC</span></div>
            </div>
          </section>

          <section className="portfolio-section section-pad site-container" id="work" data-reveal>
            <div className="section-heading-row portfolio-heading">
              <div>
                <p className="eyebrow section-eyebrow"><span>03</span> A selection of moving images</p>
                <h2 className="section-title">Selected <em>works.</em></h2>
              </div>
              <p className="section-side-copy">Every frame crafted with purpose. Every project told with creativity.</p>
            </div>
            <div className="filter-row" role="group" aria-label="Filter projects by category">
              {filters.map((filter) => (
                <button
                  key={filter}
                  className={`filter-chip${activeFilter === filter ? " is-active" : ""}`}
                  type="button"
                  aria-pressed={activeFilter === filter}
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>
            {visibleProjects.length > 0 ? (
              <div className="portfolio-grid" aria-live="polite">
                {visibleProjects.map((project) => (
                  <article className={`project-card project-card--${project.kind}`} key={project.id}>
                    <button
                      type="button"
                      className={`project-art project-art--${project.kind} project-art--${project.index}`}
                      onClick={() => openVideo(project)}
                      aria-label={`Play ${project.title}`}
                    >
                      <span className="project-art-lines" aria-hidden="true" />
                      <span className="project-art-index">{project.index}<i /> SUNNY / MOVING IMAGE</span>
                      <span className="project-art-wordmark">{project.kind === "wide" ? <>CUT<br /><em>TO</em><br />FEEL</> : <>FRAME<br /><em>AFTER</em><br />FRAME</>}</span>
                      <span className="project-art-format">{project.format} <b>·</b> {project.duration}</span>
                      <span className="project-play"><Play size={15} fill="currentColor" aria-hidden="true" /></span>
                    </button>
                    <div className="project-info">
                      <div><p>{project.category} <span>— {project.format}</span></p><h3>{project.title}</h3></div>
                      <button className="project-open" type="button" aria-label={`Open ${project.title}`} onClick={() => openVideo(project)}>
                        <ArrowUpRight size={18} aria-hidden="true" />
                      </button>
                    </div>
                    <p className="project-note">{project.note}</p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="portfolio-empty" role="status">
                <span className="empty-mark">+</span>
                <p>No uploaded work in this category yet.</p>
                <span>Only the three supplied videos are shown here for now.</span>
              </div>
            )}
            <p className="portfolio-footnote"><span className="footnote-line" /> The gallery currently features only the three videos supplied for this portfolio.</p>
          </section>

          <section className="services-section section-pad" id="services" data-reveal>
            <div className="site-container">
              <div className="section-heading-row">
                <div>
                  <p className="eyebrow section-eyebrow"><span>04</span> From first idea to final frame</p>
                  <h2 className="section-title">What I <em>create.</em></h2>
                </div>
                <p className="section-side-copy">Different tools, one goal: make something people want to keep watching.</p>
              </div>
              <div className="services-grid">
                {services.map((service) => {
                  const Icon = service.icon;
                  return (
                    <article className="service-card" key={service.number}>
                      <div className="service-card-top"><span>{service.number}</span><Icon size={22} strokeWidth={1.5} aria-hidden="true" /></div>
                      <h3>{service.title}</h3>
                      <p>{service.description}</p>
                      <span className="service-card-arrow" aria-hidden="true"><ArrowUpRight size={16} /></span>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="grade-section section-pad site-container" data-reveal>
            <div className="grade-copy">
              <p className="eyebrow section-eyebrow"><span>05</span> A before & after study</p>
              <h2 className="section-title">From raw <em>to cinematic.</em></h2>
              <p className="grade-description">A small look at how color changes the feeling of an image. Drag the handle to reveal a demonstration grade on Sunny’s supplied portrait.</p>
              <div className="grade-legend"><span><i className="legend-dot legend-raw" /> Original portrait</span><span><i className="legend-dot legend-graded" /> Demo grade</span></div>
              <p className="grade-disclaimer">Demonstration only — this comparison is not a separate client deliverable.</p>
            </div>
            <div className="grade-demo-wrap">
              <div className="grade-demo" style={gradeStyle}>
                <img className="grade-original" src={portraitAsset.url} alt="Original portrait before the demonstration color grade" width={1296} height={1944} loading="lazy" />
                <div className="grade-colored-layer" aria-hidden="true">
                  <img src={portraitAsset.url} alt="" width={1296} height={1944} loading="lazy" />
                </div>
                <span className="grade-label grade-label-before">ORIGINAL</span>
                <span className="grade-label grade-label-after">DEMO GRADE</span>
                <span className="grade-divider" aria-hidden="true"><i /></span>
              </div>
              <label className="grade-slider-label" htmlFor="grade-reveal">Drag to compare the original and demo grade</label>
              <input
                id="grade-reveal"
                className="grade-slider"
                type="range"
                min="0"
                max="100"
                value={gradeValue}
                aria-valuetext={`${gradeValue}% demonstration grade revealed`}
                onChange={(event) => setGradeValue(Number(event.currentTarget.value))}
              />
              <div className="grade-range-labels"><span>Original</span><span>Color grade</span></div>
            </div>
          </section>

          <section className="tools-section section-pad" id="tools" data-reveal>
            <div className="site-container">
              <div className="section-heading-row">
                <div>
                  <p className="eyebrow section-eyebrow"><span>06</span> Industry-standard tools</p>
                  <h2 className="section-title">Made with the <em>right tools.</em></h2>
                </div>
                <p className="section-side-copy">Trusted creative software for polished edits, motion, sound and color.</p>
              </div>
              <div className="tools-grid">
                {tools.map((tool, index) => (
                  <article className={`tool-card ${tool.className}`} key={tool.name}>
                    <span className="tool-card-index">0{index + 1}</span>
                    <span className="tool-app-mark">{tool.code}</span>
                    <h3>{tool.name}</h3>
                    <p>{tool.purpose}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="workflow-section section-pad site-container" data-reveal>
            <div className="workflow-intro">
              <p className="eyebrow section-eyebrow"><span>07</span> A good process makes room for good ideas</p>
              <h2 className="section-title">From concept <em>to final frame.</em></h2>
              <p>Clear collaboration, considered choices and care in every detail — from the first conversation to the final export.</p>
            </div>
            <div className="workflow-list">
              {workflow.map((step, index) => (
                <article className="workflow-step" key={step.number}>
                  <span className="workflow-number">{step.number}</span>
                  <div className="workflow-content"><h3>{step.title}</h3><p>{step.description}</p></div>
                  <span className={`workflow-node${index === workflow.length - 1 ? " is-last" : ""}`} aria-hidden="true" />
                </article>
              ))}
              <div className="workflow-track" aria-hidden="true"><span /></div>
            </div>
          </section>

          <section className="contact-section section-pad" id="contact" data-reveal>
            <div className="contact-glow" aria-hidden="true" />
            <div className="site-container contact-layout">
              <div className="contact-copy">
                <p className="eyebrow section-eyebrow"><span>08</span> Let’s make something meaningful</p>
                <h2>Have a vision?<br /><em>Let’s bring it to life.</em></h2>
                <p className="contact-description">Looking for creative video editing, cinematic storytelling or professional motion graphics? Let’s collaborate and make something extraordinary.</p>
                <div className="contact-direct-links">
                  <a className="button button-primary" href="tel:+916309424036">Call Sunny <ArrowUpRight size={17} aria-hidden="true" /></a>
                  <a className="button button-outline" href="https://wa.me/916309424036" target="_blank" rel="noreferrer">WhatsApp <ArrowUpRight size={17} aria-hidden="true" /></a>
                </div>
                <a className="contact-phone" href="tel:+916309424036">+91 63094 24036</a>
              </div>
              <form className="inquiry-form" onSubmit={handleInquiry}>
                <div className="form-heading"><span>01 / PROJECT ENQUIRY</span><span>LET’S TALK</span></div>
                <label className="form-field"><span>Your name</span><input name="name" type="text" placeholder="Name" autoComplete="name" required /></label>
                <label className="form-field"><span>Phone number</span><input name="phone" type="tel" placeholder="+91" autoComplete="tel" required /></label>
                <label className="form-field"><span>What do you need?</span>
                  <select name="service" defaultValue="" required>
                    <option value="" disabled>Select a service</option>
                    <option>Professional video editing</option>
                    <option>Motion graphics</option>
                    <option>Cinematic storytelling</option>
                    <option>Color grading</option>
                    <option>Social media content</option>
                    <option>Creative visual design</option>
                  </select>
                </label>
                <label className="form-field form-field-message"><span>Tell me about the project</span><textarea name="details" rows={3} placeholder="A few details about your idea…" required /></label>
                <button className="form-submit" type="submit">Send enquiry on WhatsApp <ArrowUpRight size={17} aria-hidden="true" /></button>
                <p className="form-note">Your details will be added to a WhatsApp message for Sunny.</p>
              </form>
            </div>
          </section>
        </main>

        <footer className="site-footer">
          <div className="site-container footer-main">
            <div className="footer-brand">
              <a className="wordmark" href="#home" aria-label="Sunny — back to top"><span className="wordmark-mark">S</span><span>SUNNY<span className="wordmark-period">.</span></span></a>
              <p>Video Editor &amp; Motion Graphics Designer</p>
              <span>Turning raw footage into cinematic stories.</span>
            </div>
            <div className="footer-links">
              <span className="footer-label">EXPLORE</span>
              <a href="#about">About</a><a href="#work">Selected work</a><a href="#services">Services</a>
            </div>
            <div className="footer-links">
              <span className="footer-label">SAY HELLO</span>
              <a href="tel:+916309424036">+91 63094 24036</a><a href="https://wa.me/916309424036" target="_blank" rel="noreferrer">WhatsApp Sunny <ArrowUpRight size={13} aria-hidden="true" /></a>
            </div>
            <a className="back-to-top" href="#home" aria-label="Back to top"><ArrowUp size={18} aria-hidden="true" /></a>
          </div>
          <div className="site-container footer-bottom"><span>© {new Date().getFullYear()} SUNNY. All rights reserved.</span><span>Made for stories that move.</span><a href="#home">Back to the beginning ↑</a></div>
        </footer>
      </div>

      <div className={`preloader${isLoaded ? " is-hidden" : ""}`} aria-hidden={isLoaded} role="status" aria-label="Loading Sunny portfolio">
        <div className="preloader-center"><span className="preloader-name">SUNNY<span>.</span></span><span className="preloader-caption">A STORY IN THE MAKING</span><div className="preloader-timeline"><i /><i /><i /><b /></div></div>
      </div>
      <div className="custom-cursor" aria-hidden="true"><MousePointer2 size={18} strokeWidth={1.5} /></div>

      {activeVideo && (
        <div className="video-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setActiveVideo(null);
        }}>
          <section className="video-modal" role="dialog" aria-modal="true" aria-labelledby="video-dialog-title">
            <div className="video-modal-head">
              <div><p>{activeVideo.category} <span>·</span> {activeVideo.format}</p><h2 id="video-dialog-title">{activeVideo.title}</h2></div>
              <button className="video-modal-close" type="button" ref={closeButtonRef} onClick={() => setActiveVideo(null)} aria-label="Close video preview"><X size={20} aria-hidden="true" /></button>
            </div>
            <div className={`video-embed video-embed--${activeVideo.kind}`} style={{ aspectRatio: activeVideo.ratio }}>
              <iframe
                key={activeVideo.id}
                src={`https://drive.google.com/file/d/${activeVideo.id}/preview`}
                title={`${activeVideo.title} — Google Drive video preview`}
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                allowFullScreen
                loading="eager"
              />
            </div>
            <p className="video-modal-foot"><span>Original aspect ratio preserved · {activeVideo.duration}</span><a href={`https://drive.google.com/file/d/${activeVideo.id}/view`} target="_blank" rel="noreferrer">Open in Google Drive <ArrowUpRight size={14} aria-hidden="true" /></a></p>
          </section>
        </div>
      )}
    </>
  );
}
