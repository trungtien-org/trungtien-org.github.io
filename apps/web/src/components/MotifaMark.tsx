interface MotifaMarkProps {
  className?: string;
}

/**
 * Original geometric mark for Motifa — an architectural drafting frame
 * intersecting a crisp M-monogram with a calibrated studio registration dot.
 */
export function MotifaMark({ className = "size-6" }: MotifaMarkProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="1"
        y="1"
        width="26"
        height="26"
        rx="6"
        fill="var(--foreground)"
      />
      <rect
        x="4.25"
        y="4.25"
        width="19.5"
        height="19.5"
        rx="2.5"
        stroke="var(--background)"
        strokeOpacity="0.22"
        strokeWidth="1"
      />
      <path
        d="M7.8 20V8.2H11.1L14 13.7L16.9 8.2H20.2V20H17.6V12.6L14.7 17.7H13.3L10.4 12.6V20H7.8Z"
        fill="var(--background)"
      />
      <circle cx="21.5" cy="6.5" r="2.1" fill="var(--motifa-accent)" />
    </svg>
  );
}
