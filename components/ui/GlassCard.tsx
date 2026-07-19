import clsx from "clsx";

export default function GlassCard({
  children,
  className,
  strong = false,
}: {
  children: React.ReactNode;
  className?: string;
  strong?: boolean;
}) {
  return (
    <div
      className={clsx(
        "glass-reflection glass-sheen rounded-3xl",
        strong ? "glass-panel-strong" : "glass-panel",
        className
      )}
    >
      {children}
    </div>
  );
}
