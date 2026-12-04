import { Link } from 'react-router-dom';
import { useSiteData } from '@/hooks/useSiteData';

export function AnnouncementBar() {
  const { settings } = useSiteData();
  const message = settings.announcement_text?.trim();

  // Automatically hide when empty; never display invented offers.
  if (!message) {
    return null;
  }

  const link = settings.announcement_link?.trim();

  return (
    <div className="bg-[#302520] px-4 py-2 text-center text-xs tracking-wider text-[#F8F5F0]">
      {link ? (
        link.startsWith('http') ? (
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-[#E5D9CD] hover:text-[#C5A16B] underline underline-offset-4"
          >
            {message}
          </a>
        ) : (
          <Link
            to={link}
            className="inline-flex items-center gap-2 text-[#E5D9CD] hover:text-[#C5A16B] underline underline-offset-4"
          >
            {message}
          </Link>
        )
      ) : (
        <span className="text-[#E5D9CD]">{message}</span>
      )}
    </div>
  );
}
