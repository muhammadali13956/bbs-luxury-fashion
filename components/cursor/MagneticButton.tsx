"use client";

import { useRef } from "react";
import clsx from "clsx";

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  strength?: number;
  variant?: "primary" | "glass";
}

/**
 * Button that eases toward the cursor when hovered (magnetic pull),
 * with a soft glow that rises from underneath on hover — pairs with
 * .glass-reflection / .glass-sheen in globals.css for the liquid
 * reflection sweep.
 */
export default function MagneticButton({
  children,
  className,
  strength = 0.35,
  variant = "primary",
  ...props
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);

  function handleMouseMove(e: React.MouseEvent<HTMLButtonElement>) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
  }

  function handleMouseLeave() {
    const el = ref.current;
    if (!el) return;
    el.style.transform = "translate(0px, 0px)";
  }

  return (
    <button
      ref={ref}
      data-cursor="hover"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={clsx(
        "magnetic glass-reflection glass-sheen relative inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium tracking-wide transition-[transform,box-shadow] duration-300 ease-out",
        "before:absolute before:inset-x-4 before:bottom-0 before:h-full before:rounded-full before:bg-aurora-violet/0 before:blur-2xl before:transition-all before:duration-500 hover:before:bg-aurora-violet/40 hover:before:-bottom-2",
        variant === "primary" &&
          "bg-white text-void shadow-glass hover:shadow-glow",
        variant === "glass" &&
          "glass-panel text-white hover:border-white/30",
        className
      )}
      {...props}
    >
      <span className="relative z-10">{children}</span>
    </button>
  );
}
