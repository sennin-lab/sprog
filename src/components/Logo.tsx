/** sprog logo — the line-drawn "S" mark on a teal tile (from the brand SVG). */
export function Logo({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 128 128"
      aria-hidden="true"
    >
      <rect width="128" height="128" rx="24" fill="#28576A" />
      <g fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M91 27 C80 17 58 17 44 25 C29 34 27 48 39 57 C47 63 62 65 76 69 C94 74 101 85 91 99 C80 114 55 115 38 104" />
        <path d="M91 27 L101 17" />
        <path d="M38 104 L27 115" />
      </g>
    </svg>
  );
}
