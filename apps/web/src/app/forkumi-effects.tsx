"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { mountLenses } from "./liquid-lens.ts";
import { scrollProgress } from "./scroll-progress.ts";

/** Cards that lean towards the pointer. Their transform reads --rx, --ry, --mx and --my. */
const TILT = ".stat,.gcard,.svccat,.plan,.vmc,.port-feat .pimg";
const MAGNETIC = ".btn.primary,.talk";
const CURSOR_TARGETS = `a,button,.ind,${TILT}`;

/**
 * Publishes scroll progress on every `[data-scroll]` element as --enter, --pass and
 * --exit. motion.css turns those into parallax; without them it shows the final state.
 */
function trackScroll(): { refresh: () => void; stop: () => void } {
  const onScreen = new Set<HTMLElement>();
  let raf = 0;

  const write = (element: HTMLElement): void => {
    const { top, height } = element.getBoundingClientRect();
    const { enter, pass, exit } = scrollProgress(top, height, innerHeight);
    element.style.setProperty("--enter", enter.toFixed(4));
    element.style.setProperty("--pass", pass.toFixed(4));
    element.style.setProperty("--exit", exit.toFixed(4));
  };
  const update = (): void => {
    raf = 0;
    onScreen.forEach(write);
  };
  const schedule = (): void => {
    raf ||= requestAnimationFrame(update);
  };

  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      const element = target as HTMLElement;
      // Write once on the way out too, so fast scrolling cannot leave a half-finished state.
      write(element);
      if (isIntersecting) onScreen.add(element);
      else onScreen.delete(element);
    }
  });

  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);

  return {
    refresh() {
      onScreen.clear();
      observer.disconnect();
      document
        .querySelectorAll<HTMLElement>("[data-scroll]")
        .forEach((element) => observer.observe(element));
    },
    stop() {
      cancelAnimationFrame(raf);
      observer.disconnect();
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
    },
  };
}

/** Marquees speed up with the scroll and ease back to their normal pace. */
function rushMarquees(velocity: number): void {
  for (const strip of document.querySelectorAll(".strip .t")) {
    for (const animation of strip.getAnimations()) {
      animation.playbackRate = 1 + Math.min(Math.abs(velocity) * 0.12, 7);
    }
  }
}

function trackPointer(): () => void {
  const cursor = document.getElementById("cursor");
  const dot = document.getElementById("dot");
  const mouse = { x: 0, y: 0, ringX: 0, ringY: 0, seen: false };
  let leaning: HTMLElement | null = null;
  let pulled: HTMLElement | null = null;
  let raf = 0;

  const follow = (): void => {
    raf = 0;
    mouse.ringX += (mouse.x - mouse.ringX) * 0.18;
    mouse.ringY += (mouse.y - mouse.ringY) * 0.18;
    if (cursor) cursor.style.translate = `${mouse.ringX}px ${mouse.ringY}px`;
    if (Math.hypot(mouse.x - mouse.ringX, mouse.y - mouse.ringY) > 0.1) {
      raf = requestAnimationFrame(follow);
    }
  };

  const release = (): void => {
    leaning?.classList.remove("leaning");
    for (const name of ["--rx", "--ry"]) leaning?.style.removeProperty(name);
    if (pulled) pulled.style.translate = "";
    leaning = null;
    pulled = null;
  };

  const onMove = (event: PointerEvent): void => {
    if (event.pointerType === "touch") return;
    mouse.x = event.clientX;
    mouse.y = event.clientY;
    if (!mouse.seen) {
      mouse.seen = true;
      mouse.ringX = mouse.x;
      mouse.ringY = mouse.y;
      cursor?.classList.add("on");
      dot?.classList.add("on");
    }
    if (dot) dot.style.translate = `${mouse.x}px ${mouse.y}px`;
    raf ||= requestAnimationFrame(follow);

    if (!(event.target instanceof Element)) return;
    const card = event.target.closest<HTMLElement>(TILT);
    const button = event.target.closest<HTMLElement>(MAGNETIC);
    if (card !== leaning || button !== pulled) release();
    if (card) {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      card.classList.add("leaning");
      card.style.setProperty("--rx", `${((0.5 - y) * 13).toFixed(2)}deg`);
      card.style.setProperty("--ry", `${((x - 0.5) * 15).toFixed(2)}deg`);
      card.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
      leaning = card;
    }
    if (button) {
      const rect = button.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * 0.22;
      const y = (event.clientY - rect.top - rect.height / 2) * 0.3;
      button.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      pulled = button;
    }
  };
  const onOver = (event: PointerEvent): void => {
    cursor?.classList.toggle(
      "big",
      event.target instanceof Element && !!event.target.closest(CURSOR_TARGETS),
    );
  };

  document.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerover", onOver);
  document.documentElement.addEventListener("pointerleave", release);
  return () => {
    cancelAnimationFrame(raf);
    release();
    document.removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerover", onOver);
    document.documentElement.removeEventListener("pointerleave", release);
  };
}

/** Flags the nav while a navy section is behind it, so its glass and labels can adapt. */
function adaptNav(): () => void {
  const nav = document.querySelector("nav");
  const behind = new Set<Element>();
  // A thin band at the height of the bar.
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) behind.add(target);
        else behind.delete(target);
      }
      // An attribute, because React owns the class name.
      if (nav) nav.dataset.over = behind.size > 0 ? "dark" : "light";
    },
    { rootMargin: "-5% 0px -94% 0px" },
  );
  document
    .querySelectorAll(".sec.dark,.cta-sec,footer")
    .forEach((element) => observer.observe(element));
  return () => {
    observer.disconnect();
    delete nav?.dataset.over;
  };
}

export function ForkumiEffects(): null {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const scrollRef = useRef<ReturnType<typeof trackScroll> | null>(null);

  // Site-wide listeners. All of them stay off for visitors who prefer reduced motion.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.095, anchors: true });
    lenis.on("scroll", ({ velocity }) => rushMarquees(velocity));
    lenisRef.current = lenis;
    scrollRef.current = trackScroll();
    const stopPointer = matchMedia("(hover:hover) and (pointer:fine)").matches
      ? trackPointer()
      : undefined;

    return () => {
      lenis.destroy();
      lenisRef.current = null;
      scrollRef.current?.stop();
      scrollRef.current = null;
      stopPointer?.();
    };
  }, []);

  useEffect(() => {
    const pathLocale = pathname.split("/").filter(Boolean)[0];
    document.documentElement.lang = pathLocale === "en" ? "en" : "id";

    // Drop leftover inertia, so the new page keeps the position the router gave it.
    lenisRef.current?.stop();
    lenisRef.current?.start();

    // Reveal: CSS keeps .reveal hidden until it has been on screen once.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -6% 0px" },
    );
    const observeAll = (): void => {
      document
        .querySelectorAll<HTMLElement>(".reveal:not(.in)")
        .forEach((el) => observer.observe(el));
      scrollRef.current?.refresh();
    };
    observeAll();

    // Re-observe elements that appear after route-change hydration.
    const again = window.setTimeout(observeAll, 50);
    const unmountLenses = mountLenses();
    const releaseNav = adaptNav();

    return () => {
      window.clearTimeout(again);
      unmountLenses();
      releaseNav();
      observer.disconnect();
    };
  }, [pathname]);

  return null;
}
