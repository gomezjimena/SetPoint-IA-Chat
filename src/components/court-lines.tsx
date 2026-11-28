export function CourtLines({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 200"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={className}
      aria-hidden="true"
    >
      <rect x="10" y="10" width="380" height="180" rx="2" />
      <line x1="200" y1="10" x2="200" y2="190" strokeWidth="4" />
      <line x1="133" y1="10" x2="133" y2="190" />
      <line x1="267" y1="10" x2="267" y2="190" />
    </svg>
  );
}