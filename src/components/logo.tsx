/** Two linked molecular rings: science and industry joined by one active point. */
export function Mark({ dark = false, className = 'h-10 w-auto' }: { dark?: boolean; className?: string }) {
  return (
    <svg viewBox="4 8 40 32" className={className} aria-hidden="true" fill="none" strokeWidth="3.4" strokeLinejoin="round">
      <path d="M18 12.5 28 18.3V29.7L18 35.5 8 29.7V18.3Z" stroke={dark ? '#fff' : '#0a1c40'} />
      <path d="M30 12.5 40 18.3V29.7L30 35.5 20 29.7V18.3Z" stroke={dark ? '#8fc0ff' : '#1766e8'} /><circle cx="24" cy="24" r="3.2" fill="#1fb887" />
    </svg>
  );
}
export const Logo = ({ dark = false }: { dark?: boolean }) => (
  <span className={`inline-flex items-center gap-2.5 whitespace-nowrap font-display text-[22px] font-extrabold tracking-tight ${dark ? 'text-white' : 'text-navy'}`}><Mark dark={dark} />PHARMA LINK</span>
);
