import { Outlet } from 'react-router-dom';
import { AnnouncementBar } from '@/components/AnnouncementBar';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F5F0] text-[#302520]">
      <AnnouncementBar />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
