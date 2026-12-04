import { useEffect, useMemo, useState } from 'react';
import { Calendar, MapPin, Phone, Search, Trash2 } from 'lucide-react';
import { formatDateTime, formatDisplayDate, formatPhoneHref } from '@/lib/utils';
import {
  adminDeleteBooking,
  adminFetchBookings,
  adminUpdateBooking,
} from '@/services/adminService';
import type { BookingRecord, BookingStatus } from '@/types/database';

const BOOKING_STATUSES: BookingStatus[] = [
  'New',
  'Contacted',
  'Confirmed',
  'Completed',
  'Cancelled',
];

const STATUS_BADGES: Record<BookingStatus, string> = {
  New: 'bg-amber-100 text-amber-950',
  Contacted: 'bg-sky-100 text-sky-950',
  Confirmed: 'bg-emerald-100 text-emerald-950',
  Completed: 'bg-[#EBD9D7] text-[#302520]',
  Cancelled: 'bg-rose-100 text-rose-950',
};

export function BookingsModule() {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [savedBanner, setSavedBanner] = useState('');

  const load = async () => {
    setIsLoading(true);
    try {
      const rows = await adminFetchBookings();
      setBookings(rows);
      const nextNotes: Record<string, string> = {};
      rows.forEach((r) => {
        nextNotes[r.id] = r.internal_notes || '';
      });
      setNotesDraft(nextNotes);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        b.customer_name.toLowerCase().includes(q) ||
        b.mobile_number.toLowerCase().includes(q) ||
        b.booking_reference.toLowerCase().includes(q) ||
        b.service_name.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [bookings, statusFilter, searchTerm]);

  const handleStatusChange = async (id: string, status: BookingStatus) => {
    await adminUpdateBooking(id, { status });
    setSavedBanner(`Updated booking status to "${status}".`);
    await load();
  };

  const handleSaveNotes = async (id: string) => {
    await adminUpdateBooking(id, { internal_notes: notesDraft[id] || null });
    setSavedBanner('Internal studio notes saved.');
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#302520]/45" />
            <input
              type="search"
              placeholder="Search name, phone, reference..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-full border border-[#E5D9CD] bg-white py-2 pl-9 pr-4 text-xs"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-full border border-[#E5D9CD] bg-white px-4 py-2 text-xs"
          >
            <option value="All">All Statuses</option>
            {BOOKING_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <span className="text-xs text-[#302520]/65">{filtered.length} request(s)</span>
      </div>

      {savedBanner && (
        <div className="rounded-xl border border-[#C5A16B]/50 bg-white px-4 py-2.5 text-xs text-[#302520]">
          {savedBanner}
        </div>
      )}

      {isLoading ? (
        <p className="text-sm text-[#302520]/70">Loading appointment requests...</p>
      ) : filtered.length === 0 ? (
        <div className="luxury-card rounded-2xl p-10 text-center text-sm text-[#302520]/70">
          No matching appointment bookings found.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((booking) => (
            <div key={booking.id} className="luxury-card rounded-2xl p-6 space-y-5">
              <div className="flex flex-col gap-4 border-b border-[#E5D9CD]/70 pb-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[#B98278]">
                      {booking.booking_reference}
                    </span>
                    <span
                      className={`rounded-full px-3 py-0.5 text-[11px] font-semibold ${STATUS_BADGES[booking.status]}`}
                    >
                      {booking.status}
                    </span>
                    <span className="text-[11px] text-[#302520]/55">
                      Submitted {formatDateTime(booking.created_at)}
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl font-medium text-[#302520]">
                    {booking.customer_name}
                  </h3>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#302520]/80">
                    <a
                      href={formatPhoneHref(booking.mobile_number)}
                      className="inline-flex items-center gap-1.5 font-medium hover:text-[#B98278]"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#C5A16B]" />
                      <span>{booking.mobile_number}</span>
                    </a>
                    {booking.email && <span>{booking.email}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label="Booking status"
                    value={booking.status}
                    onChange={(e) =>
                      void handleStatusChange(booking.id, e.target.value as BookingStatus)
                    }
                    className="rounded-full border border-[#C5A16B] bg-[#F8F5F0] px-4 py-2 text-xs font-medium text-[#302520]"
                  >
                    {BOOKING_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        window.confirm(
                          `Delete booking ${booking.booking_reference} for ${booking.customer_name}?`
                        )
                      ) {
                        void adminDeleteBooking(booking.id).then(load);
                      }
                    }}
                    className="rounded-lg border border-[#E5D9CD] p-2 text-rose-700 hover:border-rose-300"
                    aria-label="Delete booking"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-3">
                <div className="rounded-xl bg-[#F8F5F0]/70 p-3.5">
                  <p className="uppercase tracking-wider text-[#302520]/55">Requested Service</p>
                  <p className="mt-1 font-medium text-sm text-[#302520]">{booking.service_name}</p>
                  <p className="mt-0.5 text-[#B98278]">{booking.event_type}</p>
                </div>

                <div className="rounded-xl bg-[#F8F5F0]/70 p-3.5">
                  <p className="uppercase tracking-wider text-[#302520]/55">Event Date</p>
                  <p className="mt-1 flex items-center gap-1.5 font-medium text-sm text-[#302520]">
                    <Calendar className="h-3.5 w-3.5 text-[#C5A16B]" />
                    <span>{formatDisplayDate(booking.event_date)}</span>
                  </p>
                </div>

                <div className="rounded-xl bg-[#F8F5F0]/70 p-3.5">
                  <p className="uppercase tracking-wider text-[#302520]/55">Event Location</p>
                  <p className="mt-1 flex items-start gap-1.5 font-medium text-sm text-[#302520]">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C5A16B]" />
                    <span>{booking.event_location}</span>
                  </p>
                </div>
              </div>

              {booking.additional_requirements && (
                <div className="rounded-xl border border-[#E5D9CD]/70 bg-white p-3.5 text-xs leading-relaxed text-[#302520]/85">
                  <span className="font-semibold uppercase tracking-wider text-[#302520]/60">
                    Client Notes:{' '}
                  </span>
                  {booking.additional_requirements}
                </div>
              )}

              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <label className="block text-[11px] font-medium uppercase tracking-wider text-[#302520]/65">
                    Internal Studio Notes
                  </label>
                  <input
                    type="text"
                    value={notesDraft[booking.id] ?? ''}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({ ...prev, [booking.id]: e.target.value }))
                    }
                    placeholder="Record call back status, quoted fee, trial date..."
                    className="mt-1 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2 text-xs"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => void handleSaveNotes(booking.id)}
                  className="rounded-full bg-[#302520] px-5 py-2 text-xs font-medium uppercase tracking-wider text-white hover:bg-[#B98278]"
                >
                  Save Note
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
