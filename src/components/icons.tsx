const PATHS = {
  play: 'M6 3.5v17l15-8.5z',
  back: 'M15.5 3 6 12l9.5 9 2.5-2.600L11 12l7-6.400z',
  close: 'M5 3l7 7 7-7 2 2-7 7 7 7-2 2-7-7-7 7-2-2 7-7-7-7z',
  lock: 'M6 10V8a6 6 0 0112 0v2h1.5v11h-15V10zm3 0h6V8a3 3 0 00-6 0z',
  star: 'M12 2l3 6.7 7.3.8-5.4 5 1.5 7.200L12 18l-6.4 3.7 1.5-7.2-5.4-5 7.3-.8z',
};

export function Icon({ name, className = 'h-5 w-5' }: { name: keyof typeof PATHS; className?: string }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className={`shrink-0 fill-current ${className}`}><path d={PATHS[name]} /></svg>;
}

export function Stars({ count, className = 'h-[18px] w-[18px]' }: { count: number; className?: string }) {
  return (
    <span role="img" aria-label={`${count} of 3 stars`} className="flex gap-0.5">
      {[0, 1, 2].map(i => (
        <svg key={i} viewBox="0 0 24 24" className={`stroke-ink stroke-2 ${i < count ? 'fill-sun' : 'fill-white opacity-45'} ${className}`} strokeLinejoin="round"><path d={PATHS.star} /></svg>
      ))}
    </span>
  );
}
