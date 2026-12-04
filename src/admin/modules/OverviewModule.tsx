import { useEffect, useState } from 'react';
import {
  CalendarCheck,
  Images,
  MessageSquareText,
  Sparkles,
  Star,
} from 'lucide-react';
import type { AdminModuleKey } from '@/admin/AdminLayout';
import { formatDateTime, formatDisplayDate } from '@/lib/utils';
import { fetchDashboardOverview, type DashboardStats } from '@/services/adminService';
import type { BookingRecord, EnquiryRecord } from '@/types/database';

interface OverviewModuleProps {
  onNavigate: (module: AdminModuleKey) => void;
}

export function OverviewModule({ onNavigate }: OverviewModuleProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentBookings, setRecentBookings] = useState<BookingRecord[]>([]);
  const [recentEnquiries, setRecentEnquiries] = useState<EnquiryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setIsLoading(true);
    void fetchDashboardOverview()
      .then((res) => {
        setStats(res.stats);
        setRecentBookings(res.recentBookings);
        setRecentEnquiries(res.recentEnquiries);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load overview.'))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return <div className="text-sm text-[#302520]/70">Loading studio overview...</div>;
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
        {error}
      </div>
    );
  }

  const statCards = [
    {
      label: 'New Booking Requests',
      value: stats?.newBookings ?? 0,
      subtext: `${stats?.confirmedBookings ?? 0} confirmed • ${stats?.totalBookings ?? 0} total`,
      icon: CalendarCheck,
      target: 'bookings' as AdminModuleKey,
    },
    {
      label: 'Unread Enquiries',
      value: stats?.newEnquiries ?? 0,
      subtext: `${stats?.totalEnquiries ?? 0} total enquiries`,
      icon: MessageSquareText,
      target: 'enquiries' as AdminModuleKey,
    },
    {
      label: 'Published Services',
      value: `${stats?.publishedServices ?? 0} / ${stats?.totalServices ?? 0}`,
      subtext: 'Only published items appear publicly',
      icon: Sparkles,
      target: 'services' as AdminModuleKey,
    },
    {
      label: 'Published Portfolio Photos',
      value: `${stats?.publishedGalleryImages ?? 0} / ${stats?.totalGalleryImages ?? 0}`,
      subtext: 'Stored in Supabase Storage',
      icon: Images,
      target: 'gallery' as AdminModuleKey,
    },
    {
      label: 'Approved Reviews',
      value: stats?.approvedTestimonials ?? 0,
      subtext: 'Published client testimonials',
      icon: Star,
      target: 'testimonials' as AdminModuleKey,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.target)}
              className="luxury-card flex flex-col items-start rounded-2xl p-5 text-left"
            >
              <div className="flex w-full items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-[0.15em] text-[#B98278]">
                  {card.label}
                </span>
                <Icon className="h-4 w-4 text-[#C5A16B]" />
              </div>
              <p className="mt-3 font-serif text-3xl font-semibold text-[#302520]">
                {card.value}
              </p>
              <p className="mt-1.5 text-xs text-[#302520]/65">{card.subtext}</p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="luxury-card min-w-0 rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 border-b border-[#E5D9CD] pb-4">
            <h2 className="font-serif text-2xl font-medium text-[#302520]">
              Recent Appointment Requests
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('bookings')}
              className="text-xs font-medium uppercase tracking-wider text-[#B98278] hover:underline"
            >
              Manage All
            </button>
          </div>
          {recentBookings.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#302520]/65">
              No appointment requests submitted yet.
            </p>
          ) : (
            <div className="divide-y divide-[#E5D9CD]/70">
              {recentBookings.map((booking) => (
                <div key={booking.id} className="flex items-center justify-between gap-4 py-3.5">
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-[#302520] truncate">
                      {booking.customer_name} •{' '}
                      <span className="font-mono text-xs text-[#B98278]">
                        {booking.booking_reference}
                      </span>
                    </p>
                    <p className="text-xs text-[#302520]/70 truncate">
                      {booking.service_name} — {formatDisplayDate(booking.event_date)}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#EBD9D7] px-3 py-1 text-[11px] font-medium text-[#302520]">
                    {booking.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="luxury-card min-w-0 rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 border-b border-[#E5D9CD] pb-4">
            <h2 className="font-serif text-2xl font-medium text-[#302520]">
              Recent Customer Enquiries
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('enquiries')}
              className="text-xs font-medium uppercase tracking-wider text-[#B98278] hover:underline"
            >
              Manage All
            </button>
          </div>
          {recentEnquiries.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#302520]/65">
              No contact enquiries received yet.
            </p>
          ) : (
            <div className="divide-y divide-[#E5D9CD]/70">
              {recentEnquiries.map((enq) => (
                <div key={enq.id} className="flex items-center justify-between gap-4 py-3.5">
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-[#302520] truncate">
                      {enq.customer_name} ({enq.phone_number})
                    </p>
                    <p className="text-xs text-[#302520]/70 truncate">{enq.message}</p>
                    <p className="text-[11px] text-[#302520]/50">
                      {formatDateTime(enq.created_at)}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#F8F5F0] border border-[#E5D9CD] px-3 py-1 text-[11px] font-medium text-[#302520]">
                    {enq.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
