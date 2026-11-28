import { VolleyBall } from "@/components/volley-ball";

export function Logo({ className = "text-2xl" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 font-display font-extrabold uppercase tracking-wide ${className}`}
    >
      <VolleyBall className="size-[1.3em] text-accent" />
      <span>
        SetPoint <span className="text-accent">AI</span>
      </span>
    </span>
  );
}