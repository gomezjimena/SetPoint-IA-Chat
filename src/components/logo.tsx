import { VolleyBall } from "@/components/volley-ball";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 font-display text-2xl font-extrabold uppercase tracking-wide ${className}`}
    >
      <VolleyBall className="size-8 text-accent" />
      <span>
        SetPoint <span className="text-accent">AI</span>
      </span>
    </span>
  );
}