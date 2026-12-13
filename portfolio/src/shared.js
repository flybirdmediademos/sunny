import { createContext, createElement, useContext, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

export const EASE = [0.22, 1, 0.36, 1];

export const SITE_OWNER = {
  wordmark: "SUNNY",
  fullName: "Nerella Ramakrishna Sunny",
  country: "India",
  city: null,
  email: null,
  instagram: null,
  studioName: null,
  phoneDisplay: "+91 63094 24036",
  phoneHref: "tel:+916309424036",
  whatsappHref: "https://wa.me/916309424036",
  portraitSrc: "./Asset/portrait.jpg",
  portraitWidth: 683,
  portraitHeight: 1024,
  portraitAlt: "Sunny standing on a beach at sunset",
  roles: ["Video Editor", "Motion Designer", "Web & Data Builder"],
  disciplines: [
    "Video Editing",
    "Motion Graphics",
    "Color Grading",
    "Web Design",
    "Data Engineering",
    "Visual Storytelling",
  ],
};

const STORAGE_KEY = "sunny-motion";

export const MotionContext = createContext({
  motionEnabled: true,
  reducedMotion: false,
  canAnimate: true,
  toggleMotion: () => {},
});

export function useMotion() {
  return useContext(MotionContext);
}

export function MotionProvider({ children }) {
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  const [motionEnabled, setMotionEnabled] = useState(() => {
    if (typeof window === "undefined") return true;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "off") return false;
      if (saved === "on") return true;
    } catch {
      // Ignore storage read errors
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return false;
    }
    return true;
  });

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (event) => setReducedMotion(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const canAnimate = motionEnabled && !reducedMotion;

  useEffect(() => {
    document.documentElement.setAttribute("data-motion", canAnimate ? "on" : "off");
    try {
      window.localStorage.setItem(STORAGE_KEY, motionEnabled ? "on" : "off");
    } catch {
      // Ignore storage write errors
    }
  }, [canAnimate, motionEnabled]);

  const value = useMemo(
    () => ({
      motionEnabled,
      reducedMotion,
      canAnimate,
      toggleMotion: () => setMotionEnabled((prev) => !prev),
    }),
    [motionEnabled, reducedMotion, canAnimate],
  );

  return createElement(MotionContext.Provider, { value }, children);
}

export function Reveal({ children, className = "", delay = 0, as = "div" }) {
  const { canAnimate } = useMotion();

  if (!canAnimate) {
    return createElement(as, { className }, children);
  }

  const MotionTag = motion[as] || motion.div;
  return createElement(
    MotionTag,
    {
      className,
      initial: { y: 32, filter: "blur(8px)", opacity: 0 },
      whileInView: { y: 0, filter: "blur(0px)", opacity: 1 },
      viewport: { once: false, amount: 0.14 },
      transition: { duration: 0.75, ease: EASE, delay },
    },
    children,
  );
}
