export function AvatarBadge({ size = 'sm' }) {
  const dim = size === 'md' ? 'h-8 w-8' : 'h-6 w-6';
  return (
    <span
      className={`${dim} relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#DCEBFC] ring-1 ring-white/80`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 36 36" className="h-full w-full" fill="none">
        <circle cx="18" cy="18" r="18" fill="#DCEBFC" />
        <path d="M9 32c1.2-5.4 4.8-8.5 9-8.5s7.8 3.1 9 8.5" fill="#1E293B" />
        <circle cx="18" cy="15" r="6.2" fill="#F2C9A0" />
        <path
          d="M11.6 14.3c.2-4.1 2.9-6.6 6.4-6.6 3.5 0 6.2 2.4 6.4 6.5-1.7-1.4-3.7-2.1-6.4-2.1s-4.7.8-6.4 2.2Z"
          fill="#2B2118"
        />
        <circle cx="15.8" cy="15.2" r="0.8" fill="#1E293B" />
        <circle cx="20.2" cy="15.2" r="0.8" fill="#1E293B" />
        <path d="M16.1 17.8c.5.5 1.2.8 1.9.8s1.4-.3 1.9-.8" stroke="#9A5B3E" strokeWidth="0.9" strokeLinecap="round" />
      </svg>
    </span>
  );
}
