import { Link } from 'react-router-dom';
import { useSiteData } from '@/hooks/useSiteData';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  className?: string;
  linkTo?: string;
}

export function BrandLogo({ variant = 'dark', className, linkTo = '/' }: BrandLogoProps) {
  const { settings } = useSiteData();
  const isLight = variant === 'light';

  const content = settings.logo_url ? (
    <div className={cn('inline-flex min-w-0 items-center gap-2.5 sm:gap-3', className)}>
      <img
        src={settings.logo_url}
        alt={settings.business_name}
        className="h-9 w-auto max-w-[140px] object-contain sm:h-10 sm:max-w-[180px]"
      />
      <span className="sr-only">{settings.business_name}</span>
    </div>
  ) : (
    <div className={cn('inline-flex min-w-0 items-center gap-2.5 sm:gap-3 group', className)}>
      <span
        aria-hidden="true"
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-serif text-sm font-medium tracking-wider transition-transform duration-300 group-hover:scale-105 sm:h-10 sm:w-10 sm:text-base',
          isLight
            ? 'border-[#C5A16B]/70 bg-[#302520] text-[#C5A16B]'
            : 'border-[#C5A16B]/80 bg-[#302520] text-[#C5A16B]'
        )}
      >
        PM
      </span>
      <div className="flex min-w-0 flex-col leading-none">
        <span
          className={cn(
            'truncate font-serif text-lg font-semibold tracking-wide sm:text-2xl',
            isLight ? 'text-[#F8F5F0]' : 'text-[#302520]'
          )}
        >
          {settings.business_name.replace(/\s+Makeover\s+Artist$/i, '') || 'Poomagal'}
        </span>
        <span
          className={cn(
            'mt-0.5 truncate text-[9px] font-medium uppercase tracking-[0.18em] sm:text-[10px] sm:tracking-[0.26em]',
            isLight ? 'text-[#C5A16B]' : 'text-[#B98278]'
          )}
        >
          Makeover Artist
        </span>
      </div>
    </div>
  );

  if (!linkTo) return content;

  return (
    <Link
      to={linkTo}
      aria-label={`${settings.business_name} Home`}
      className="inline-flex min-w-0 shrink-0"
    >
      {content}
    </Link>
  );
}
