interface AmaniIconProps {
  size?: number;
  className?: string;
}

export default function AmaniIcon({ size = 24, className }: AmaniIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* horizon / steady ground */}
      <path
        d="M3.5 15.5c2-2.6 5-4 8.5-4s6.5 1.4 8.5 4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* gentle rise, off-centre */}
      <path
        d="M9 11.5c0-2.4 1.3-4.3 3-5.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.55"
      />
      <circle cx="12.4" cy="5.4" r="1.15" fill="currentColor" />
    </svg>
  );
}
