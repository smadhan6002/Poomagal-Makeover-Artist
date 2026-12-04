import { useEffect, useState } from 'react';
import { Eye, EyeOff, Loader2, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import {
  adminDeleteTestimonial,
  adminFetchTestimonials,
  adminSaveTestimonial,
} from '@/services/adminService';
import type { TestimonialRecord } from '@/types/database';

export function TestimonialsModule() {
  const [reviews, setReviews] = useState<TestimonialRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [editing, setEditing] = useState<{
    id?: string;
    client_name: string;
    occasion: string;
    rating: number;
    review_text: string;
    source_label: string;
    is_approved: boolean;
    is_published: boolean;
    display_order: number;
  } | null>(null);

  const load = async () => {
    setIsLoading(true);
    try {
      setReviews(await adminFetchTestimonials());
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setIsSaving(true);
    try {
      await adminSaveTestimonial(editing);
      setEditing(null);
      await load();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-[#302520]/75">
          Only genuine, approved, and published client testimonials appear on the public website.
        </p>
        <button
          type="button"
          onClick={() =>
            setEditing({
              client_name: '',
              occasion: '',
              rating: 5,
              review_text: '',
              source_label: 'Google Review',
              is_approved: true,
              is_published: false,
              display_order: reviews.length + 1,
            })
          }
          className="inline-flex items-center gap-2 rounded-full bg-[#302520] px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-white hover:bg-[#B98278]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Verified Review</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="luxury-card rounded-2xl p-6 space-y-4">
          <h2 className="font-serif text-2xl font-medium">
            {editing.id ? 'Edit Testimonial' : 'Add Genuine Client Testimonial'}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input
              required
              placeholder="Client Name *"
              value={editing.client_name}
              onChange={(e) => setEditing({ ...editing, client_name: e.target.value })}
              className="rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
            />
            <input
              placeholder="Occasion (e.g., Bridal Muhurtham)"
              value={editing.occasion}
              onChange={(e) => setEditing({ ...editing, occasion: e.target.value })}
              className="rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
            />
            <input
              placeholder="Source (e.g., Google Review)"
              value={editing.source_label}
              onChange={(e) => setEditing({ ...editing, source_label: e.target.value })}
              className="rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium uppercase">Rating (1–5)</label>
              <select
                value={editing.rating}
                onChange={(e) => setEditing({ ...editing, rating: Number(e.target.value) })}
                className="mt-1 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2 text-sm"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} Stars
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium uppercase">Display Order</label>
              <input
                type="number"
                value={editing.display_order}
                onChange={(e) =>
                  setEditing({ ...editing, display_order: Number(e.target.value) || 0 })
                }
                className="mt-1 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <textarea
            required
            rows={3}
            placeholder="Exact client review text *"
            value={editing.review_text}
            onChange={(e) => setEditing({ ...editing, review_text: e.target.value })}
            className="w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
          />

          <div className="flex flex-wrap gap-6">
            <label className="inline-flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={editing.is_approved}
                onChange={(e) => setEditing({ ...editing, is_approved: e.target.checked })}
                className="h-4 w-4 accent-[#302520]"
              />
              <span>Approved authentic review</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={editing.is_published}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
                className="h-4 w-4 accent-[#302520]"
              />
              <span>Publish publicly</span>
            </label>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-[#E5D9CD] px-5 py-2 text-xs uppercase"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-full bg-[#302520] px-5 py-2 text-xs uppercase text-white"
            >
              {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Save Review</span>
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <p className="text-sm text-[#302520]/70">Loading testimonials...</p>
      ) : reviews.length === 0 ? (
        <div className="luxury-card rounded-2xl p-10 text-center text-sm text-[#302520]/70">
          No client testimonials added yet. When none are published, the public website links
          honestly to your verified Google Maps reviews.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((rev) => (
            <div key={rev.id} className="luxury-card rounded-2xl p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1 text-[#C5A16B]">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-[#C5A16B]" />
                    ))}
                  </div>
                  <h3 className="mt-2 font-serif text-xl font-medium text-[#302520]">
                    {rev.client_name}
                  </h3>
                  <p className="text-xs text-[#B98278]">
                    {[rev.occasion, rev.source_label].filter(Boolean).join(' • ')}
                  </p>
                </div>
                <span
                  className={
                    rev.is_approved && rev.is_published
                      ? 'rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-900'
                      : 'rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-semibold text-amber-900'
                  }
                >
                  {rev.is_approved && rev.is_published ? 'Published' : 'Hidden'}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-[#302520]/80 italic">
                &ldquo;{rev.review_text}&rdquo;
              </p>

              <div className="flex items-center justify-end gap-2 border-t border-[#E5D9CD]/70 pt-3">
                <button
                  type="button"
                  onClick={() =>
                    void adminSaveTestimonial({ ...rev, is_published: !rev.is_published }).then(
                      load
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-[#E5D9CD] px-3 py-1 text-xs"
                >
                  {rev.is_published ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                  <span>{rev.is_published ? 'Unpublish' : 'Publish'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      id: rev.id,
                      client_name: rev.client_name,
                      occasion: rev.occasion || '',
                      rating: rev.rating,
                      review_text: rev.review_text,
                      source_label: rev.source_label || '',
                      is_approved: rev.is_approved,
                      is_published: rev.is_published,
                      display_order: rev.display_order,
                    })
                  }
                  className="rounded-lg border border-[#E5D9CD] p-1.5"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Delete review from ${rev.client_name}?`)) {
                      void adminDeleteTestimonial(rev.id).then(load);
                    }
                  }}
                  className="rounded-lg border border-[#E5D9CD] p-1.5 text-rose-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
