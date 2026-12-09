"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Site-wide motion: smooth scrolling (Lenis, started once the page is idle so it never slows
 * the first load) and fade-up reveals for every element marked `data-reveal`, `data-split` or
 * the older `.reveal` class as it enters the screen. Nothing moves with reduced motion.
 */
export function MotionRoot() {
  const path = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop = () => {};
    let cancelled = false;
    const start = async () => {
      const { default: Lenis } = await import("lenis");
      if (cancelled) return;
      const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95, anchors: { offset: -96 } });
      let id = 0;
      const raf = (t: number) => { lenis.raf(t); id = requestAnimationFrame(raf); };
      id = requestAnimationFrame(raf);
      document.documentElement.classList.add("smooth");
      stop = () => { cancelAnimationFrame(id); lenis.destroy(); document.documentElement.classList.remove("smooth"); };
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const later = () => (w.requestIdleCallback ? w.requestIdleCallback(start, { timeout: 4000 }) : setTimeout(start, 2500));
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later, { once: true });
    return () => { cancelled = true; window.removeEventListener("load", later); stop(); };
  }, []);

  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-in]), .reveal:not([data-in]), [data-split]:not([data-in]), [data-unveil]:not([data-in])")];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window);
    // Whatever is already on screen stays as it is; only what comes into view later animates in.
    // Measure everything first, then write (one layout, not one per element).
    const vh = window.innerHeight;
    const tops = els.map((e) => e.getBoundingClientRect().top);
    const later = els.filter((e, i) => { if (still || tops[i] < vh * 0.92) { e.setAttribute("data-in", ""); return false; } return true; });
    document.documentElement.classList.add("motion");
    if (still) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.setAttribute("data-in", ""); io.unobserve(e.target); } }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    later.forEach((e) => io.observe(e));
    // Backup for fast scrolling: anything that has reached the screen is shown
    let queued = false;
    const sweep = () => {
      queued = false;
      const lim = window.innerHeight * 0.95;
      const pending = later.filter((e) => !e.hasAttribute("data-in"));
      const tops = pending.map((e) => e.getBoundingClientRect().top);
      pending.forEach((e, i) => { if (tops[i] < lim) { e.setAttribute("data-in", ""); io.unobserve(e); } });
    };
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(sweep); } };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); };
  }, [path]);

  return null;
}
