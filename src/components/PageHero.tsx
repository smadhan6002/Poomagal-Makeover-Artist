interface PageHeroProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
}

export function PageHero({ eyebrow, title, subtitle }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-[#E5D9CD] bg-[#EBD9D7]/35 py-12 sm:py-16 lg:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            'radial-gradient(circle at 20% 20%, rgba(197,161,107,0.18), transparent 55%), radial-gradient(circle at 80% 80%, rgba(185,130,120,0.14), transparent 55%)',
        }}
      />
      <div className="relative mx-auto max-w-4xl min-w-0 px-4 text-center sm:px-6 lg:px-8 animate-fade-up">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#B98278] sm:tracking-[0.28em]">
          {eyebrow}
        </p>
        <h1 className="mt-3 break-words font-serif text-[clamp(2rem,5vw,3.1rem)] font-medium leading-[1.12] tracking-tight text-[#302520]">
          {title}
        </h1>
        <div className="mx-auto mt-5 h-[1px] w-20 bg-[#C5A16B]" />
        {subtitle && (
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-[#302520]/80 sm:text-base">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
