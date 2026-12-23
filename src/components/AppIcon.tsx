interface AppIconProps {
  size?: number;
  className?: string;
}

export function AppIcon({ size = 36, className = '' }: AppIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill="#0F766E" />
      <rect x="14" y="18" width="36" height="28" rx="6" fill="#FFFFFF" fillOpacity="0.96" />
      <path
        d="M36 27H50V37H36C33.2386 37 31 34.7614 31 32C31 29.2386 33.2386 27 36 27Z"
        fill="#0F766E"
      />
      <circle cx="36.5" cy="32" r="2.25" fill="#FFFFFF" />
      <path
        d="M20 27H25M20 33H24M20 39H28"
        stroke="#0F766E"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeOpacity="0.32"
      />
    </svg>
  );
}
