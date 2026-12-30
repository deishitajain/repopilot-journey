interface Props {
  className?: string;
}

export function BrandMark({ className = "h-6 w-6" }: Props) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <defs>
        <linearGradient id="rp-grad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="oklch(0.72 0.17 290)" />
          <stop offset="55%" stopColor="oklch(0.7 0.14 245)" />
          <stop offset="100%" stopColor="oklch(0.82 0.09 210)" />
        </linearGradient>
      </defs>
      <rect
        x="1.5"
        y="1.5"
        width="29"
        height="29"
        rx="8"
        stroke="url(#rp-grad)"
        strokeWidth="1.5"
      />
      <path
        d="M10 22V10h6.5a3.5 3.5 0 0 1 1.6 6.6L22 22M10 16h6"
        stroke="url(#rp-grad)"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
