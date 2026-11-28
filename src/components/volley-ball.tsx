export function VolleyBall({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="var(--surface)" stroke="currentColor" strokeWidth="4" />
      <path
        d="M50 4c-14 14-20 30-18 46M50 4c10 20 28 30 44 34M8 66c20-6 36-2 48 12M92 62C76 52 60 54 50 66"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}