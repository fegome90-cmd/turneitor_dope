export function TurnadasIcon({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} shrink-0`}
      role="img"
      aria-label="Ícono Turnadas nocturnas"
    >
      {/* shadcn zinc dark container */}
      <rect
        x="0.75"
        y="0.75"
        width="30.5"
        height="30.5"
        rx="7"
        className="fill-zinc-950 stroke-zinc-800"
        strokeWidth="1.2"
      />

      {/* Internal Grid Guide / Subtle Time track marks */}
      <line x1="8" y1="18" x2="8" y2="25" stroke="#27272A" strokeWidth="0.8" strokeDasharray="1 1" />
      <line x1="16" y1="18" x2="16" y2="25" stroke="#27272A" strokeWidth="0.8" strokeDasharray="1 1" />
      <line x1="24" y1="18" x2="24" y2="25" stroke="#27272A" strokeWidth="0.8" strokeDasharray="1 1" />

      {/* Structured Moon & Clock / Nighttime indicator */}
      <path
        d="M20.5 7.2C19.2 7.2 18 7.7 17.1 8.6C16.2 9.5 15.7 10.7 15.7 12C15.7 13.3 16.2 14.5 17.1 15.4C18 16.3 19.2 16.8 20.5 16.8C21.4 16.8 22.3 16.5 23 16C21.6 15.8 20.3 14.9 19.7 13.5C19.1 12.1 19.3 10.5 20.2 9.4C20.8 8.6 21.6 8.1 22.5 7.9C21.9 7.4 21.2 7.2 20.5 7.2Z"
        fill="#FAFAFA"
      />

      {/* 3 Balanced Shift Timeline Blocks (50% overlapping model) */}
      {/* Colleague 1 Shift: offset 0 (left 7.5 to 17.5) */}
      <rect x="7.5" y="18" width="9.5" height="2" rx="1" fill="#FAFAFA" />

      {/* Colleague 2 Shift: offset mid (left 11.25 to 20.75) */}
      <rect x="11.25" y="21.5" width="9.5" height="2" rx="1" fill="#A1A1AA" />

      {/* Colleague 3 Shift: offset end (left 15 to 24.5) */}
      <rect x="15" y="25" width="9.5" height="2" rx="1" fill="#52525B" />

      {/* Active verification anchor dot */}
      <circle cx="8.5" cy="9" r="1.25" fill="#10B981" />
    </svg>
  );
}

