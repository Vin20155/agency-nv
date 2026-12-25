import { resolveMediaUrl } from '../utils/media';

export function BrandLogo({ name = 'Agency.nv', logoUrl = '', className = '' }) {
  if (logoUrl) {
    return (
      <img
        src={resolveMediaUrl(logoUrl)}
        alt={name}
        className={`h-8 w-auto object-contain ${className}`}
      />
    );
  }

  const parts = name.split('.');
  if (parts.length > 1) {
    const first = parts[0];
    const rest = parts.slice(1).join('.');
    return (
      <span className={`font-display text-[22px] font-bold tracking-[-0.03em] leading-none ${className}`}>
        <span className="text-[#2786E8]">{first}.</span>
        <span className="text-[#101828]">{rest}</span>
      </span>
    );
  }

  return (
    <span className={`font-display text-[22px] font-bold tracking-[-0.03em] text-[#101828] leading-none ${className}`}>
      {name}
    </span>
  );
}
