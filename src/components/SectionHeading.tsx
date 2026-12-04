import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'center' | 'left';
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  className,
}: SectionHeadingProps) {
  const centered = align === 'center';

  return (
    <div className={cn(centered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl', className)}>
      {eyebrow && (
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#B98278]">
          {eyebrow}
        </p>
      )}
      <h2 className="mt-3 font-serif text-3xl font-medium leading-tight text-[#302520] sm:text-4xl lg:text-[2.75rem]">
        {title}
      </h2>
      <div
        className={cn(
          'mt-4 h-[1px] w-16 bg-[#C5A16B]',
          centered ? 'mx-auto' : 'ml-0'
        )}
      />
      {subtitle && (
        <p className="mt-5 text-sm leading-relaxed text-[#302520]/75 sm:text-base">
          {subtitle}
        </p>
      )}
    </div>
  );
}
