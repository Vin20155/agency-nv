import { resolveMediaUrl } from '../utils/media';

export function BrandMark({ client }) {
  if (client.logo) {
    return (
      <img
        src={resolveMediaUrl(client.logo)}
        alt={client.name}
        className="h-7 w-auto object-contain opacity-75 grayscale transition hover:opacity-100 hover:grayscale-0"
      />
    );
  }

  const lower = (client.name || '').toLowerCase();

  if (lower.includes('webflow')) {
    return (
      <span className="inline-flex items-center gap-2 text-[#111827]/85 transition hover:text-[#101828]">
        <svg viewBox="0 0 24 16" className="h-4 w-6 fill-current" aria-hidden="true">
          <path d="M17.8 0 14 7.7 12.6 0H8.9L5.4 7.8 4.1 0H0l2.8 16h3.9l3.7-7.8L11.9 16h3.9L24 0h-6.2Z" />
        </svg>
        <span className="font-display text-[17px] font-bold tracking-tight">Webflow</span>
      </span>
    );
  }

  if (lower.includes('wordpress')) {
    return (
      <span className="inline-flex items-center gap-2 text-[#111827]/85 transition hover:text-[#101828]">
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
          <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm0 1.6a8.4 8.4 0 0 1 7.2 4.1h-1.6a1.5 1.5 0 0 0-1.3 1.7c.2 1.2.6 2.1.6 3.1 0 .9-.2 1.7-.6 2.8l-1.9-5.6h1.1l-.1-.7h-3.6l.1.7h.9l1.3 3.7-1.8 5.4L9 9.7h1l-.1-.7H6.2l.1.7h.8l3.2 8.7A8.4 8.4 0 0 1 12 3.6Z" />
        </svg>
        <span className="font-serif text-[16px] font-semibold tracking-wide">WordPress</span>
      </span>
    );
  }

  if (lower.includes('umbraco')) {
    return (
      <span className="font-display text-[18px] font-bold lowercase tracking-[-0.02em] text-[#111827]/85 transition hover:text-[#101828]">
        umbraco
      </span>
    );
  }

  if (lower.includes('laravel')) {
    return (
      <span className="inline-flex items-center gap-1.5 text-[#111827]/85 transition hover:text-[#101828]">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M4 7.5 8 5l4 2.5v5L8 15l-4-2.5v-5Z" />
          <path d="M12 12.5 16 10l4 2.5v5L16 20l-4-2.5v-5Z" />
          <path d="M8 15v5l4-2.5" />
        </svg>
        <span className="font-display text-[17px] font-semibold tracking-tight">Laravel</span>
      </span>
    );
  }

  if (lower.includes('shopify')) {
    return (
      <span className="inline-flex items-center gap-1.5 text-[#111827]/85 transition hover:text-[#101828]">
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
          <path d="M19.5 6.4c-.1-.3-.4-.4-.6-.4h-2a3.9 3.9 0 0 0-3.8-3 3.9 3.9 0 0 0-3.8 3H7.1c-.3 0-.6.2-.7.5L4 19.6a.7.7 0 0 0 .7.8h14.6a.7.7 0 0 0 .7-.8L19.5 6.4ZM13.1 4.4A2.5 2.5 0 0 1 15.5 6h-4.8a2.5 2.5 0 0 1 2.4-1.6Z" />
        </svg>
        <span className="font-display text-[17px] font-bold tracking-tight">shopify</span>
      </span>
    );
  }

  return (
    <span className="font-display text-[16px] font-bold tracking-tight text-[#111827]/80 transition hover:text-[#101828]">
      {client.name}
    </span>
  );
}
