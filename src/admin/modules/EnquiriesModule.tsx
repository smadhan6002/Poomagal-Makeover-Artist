import { useEffect, useMemo, useState } from 'react';
import { Phone, Search, Trash2 } from 'lucide-react';
import { formatDateTime, formatPhoneHref } from '@/lib/utils';
import {
  adminDeleteEnquiry,
  adminFetchEnquiries,
  adminUpdateEnquiry,
} from '@/services/adminService';
import type { EnquiryRecord, EnquiryStatus } from '@/types/database';

const ENQUIRY_STATUSES: EnquiryStatus[] = ['New', 'Reviewed', 'Replied', 'Archived'];

export function EnquiriesModule() {
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    setIsLoading(true);
    try {
      const rows = await adminFetchEnquiries();
      setEnquiries(rows);
      const next: Record<string, string> = {};
      rows.forEach((r) => {
        next[r.id] = r.internal_notes || '';
      });
      setNotesDraft(next);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const filtered = useMemo(() => {
    return enquiries.filter((item) => {
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        item.customer_name.toLowerCase().includes(q) ||
        item.phone_number.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [enquiries, statusFilter, searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#302520]/45" />
            <input
              type="search"
              placeholder="Search customer, phone, message..."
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
            {ENQUIRY_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
        <span className="text-xs text-[#302520]/65">{filtered.length} enquiry(s)</span>
      </div>

      {isLoading ? (
        <p className="text-sm text-[#302520]/70">Loading customer enquiries...</p>
      ) : filtered.length === 0 ? (
        <div className="luxury-card rounded-2xl p-10 text-center text-sm text-[#302520]/70">
          No customer enquiries found.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <div key={item.id} className="luxury-card rounded-2xl p-6 space-y-4">
              <div className="flex flex-col gap-3 border-b border-[#E5D9CD]/70 pb-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-2xl font-medium text-[#302520]">
                      {item.customer_name}
                    </h3>
                    <span className="rounded-full bg-[#EBD9D7] px-2.5 py-0.5 text-[11px] font-medium">
                      {item.status}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-[#302520]/75">
                    <a
                      href={formatPhoneHref(item.phone_number)}
                      className="inline-flex items-center gap-1 font-medium hover:text-[#B98278]"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#C5A16B]" />
                      <span>{item.phone_number}</span>
                    </a>
                    {item.email && <span>{item.email}</span>}
                    <span>{formatDateTime(item.created_at)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={item.status}
                    onChange={(e) =>
                      void adminUpdateEnquiry(item.id, {
                        status: e.target.value as EnquiryStatus,
                      }).then(load)
                    }
                    className="rounded-full border border-[#C5A16B] bg-[#F8F5F0] px-4 py-1.5 text-xs font-medium"
                  >
                    {ENQUIRY_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Delete enquiry from ${item.customer_name}?`)) {
                        void adminDeleteEnquiry(item.id).then(load);
                      }
                    }}
                    className="rounded-lg border border-[#E5D9CD] p-2 text-rose-700"
                    aria-label="Delete enquiry"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="rounded-xl bg-[#F8F5F0]/80 p-4 text-sm leading-relaxed text-[#302520]">
                {item.message}
              </p>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <label className="block text-[11px] font-medium uppercase tracking-wider text-[#302520]/65">
                    Internal Notes
                  </label>
                  <input
                    type="text"
                    value={notesDraft[item.id] ?? ''}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({ ...prev, [item.id]: e.target.value }))
                    }
                    placeholder="Add follow-up notes..."
                    className="mt-1 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2 text-xs"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void adminUpdateEnquiry(item.id, {
                      internal_notes: notesDraft[item.id] || null,
                    }).then(load)
                  }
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
