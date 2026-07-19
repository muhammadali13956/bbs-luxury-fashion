"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Desktop-only custom cursor: a glowing dot plus a trailing ring that
 * eases toward the pointer, expands over anything with
 * data-cursor="hover" or a `magnetic` element, and updates
 * --cursor-x/--cursor-y so .glass-sheen elements can render a
 * light patch that follows the pointer through the glass.
 */
export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    setEnabled(isFinePointer);
    if (!isFinePointer) return;

    let ringX = window.innerWidth / 2;
    let ringY = window.innerHeight / 2;
    let targetX = ringX;
    let targetY = ringY;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }

      document.documentElement.style.setProperty("--cursor-x", `${targetX}px`);
      document.documentElement.style.setProperty("--cursor-y", `${targetY}px`);

      const el = document.elementFromPoint(targetX, targetY) as HTMLElement | null;
      const interactive = el?.closest('[data-cursor="hover"], button, a, .magnetic');
      if (ringRef.current) {
        ringRef.current.style.width = interactive ? "64px" : "40px";
        ringRef.current.style.height = interactive ? "64px" : "40px";
        ringRef.current.style.marginLeft = interactive ? "-32px" : "-20px";
        ringRef.current.style.marginTop = interactive ? "-32px" : "-20px";
        ringRef.current.style.borderColor = interactive
          ? "rgba(255,111,181,0.7)"
          : "rgba(255,255,255,0.35)";
      }
    };

    const loop = () => {
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("mousemove", onMove);
    raf = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div ref={dotRef} className="bbs-cursor" />
      <div ref={ringRef} className="bbs-cursor-ring" />
    </>
  );
}
