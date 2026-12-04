import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { ImageUploaderField } from '@/admin/components/ImageUploaderField';
import { slugify } from '@/lib/utils';
import {
  adminDeleteService,
  adminFetchCategories,
  adminFetchServices,
  adminSaveService,
} from '@/services/adminService';
import type { ServiceCategory, ServiceItem } from '@/types/database';

interface ServiceFormState {
  id?: string;
  category_id: string;
  title: string;
  slug: string;
  short_description: string;
  description: string;
  price_label: string;
  duration_note: string;
  image_url: string;
  storage_path: string | null;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
}

const EMPTY_FORM: ServiceFormState = {
  category_id: '',
  title: '',
  slug: '',
  short_description: '',
  description: '',
  price_label: '',
  duration_note: '',
  image_url: '',
  storage_path: null,
  is_featured: false,
  is_published: false,
  display_order: 0,
};

export function ServicesModule() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [publishFilter, setPublishFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [editing, setEditing] = useState<ServiceFormState | null>(null);
  const [message, setMessage] = useState('');

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [loadedServices, loadedCategories] = await Promise.all([
        adminFetchServices(),
        adminFetchCategories(),
      ]);
      setServices(loadedServices);
      setCategories(loadedCategories);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to load services.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const filteredServices = useMemo(() => {
    return services.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter =
        publishFilter === 'all' ||
        (publishFilter === 'published' && item.is_published) ||
        (publishFilter === 'draft' && !item.is_published);
      return matchesSearch && matchesFilter;
    });
  }, [services, searchTerm, publishFilter]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setIsSaving(true);
    setMessage('');
    try {
      await adminSaveService({
        ...editing,
        slug: editing.slug.trim() || slugify(editing.title),
      });
      setEditing(null);
      await loadData();
      setMessage('Service saved successfully.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to save service.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTogglePublish = async (item: ServiceItem) => {
    await adminSaveService({
      ...item,
      is_published: !item.is_published,
    });
    await loadData();
  };

  const handleReorder = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= services.length) return;
    const current = services[index];
    const swap = services[targetIdx];
    await Promise.all([
      adminSaveService({ ...current, display_order: swap.display_order }),
      adminSaveService({ ...swap, display_order: current.display_order }),
    ]);
    await loadData();
  };

  const handleDelete = async (item: ServiceItem) => {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    await adminDeleteService(item);
    await loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#302520]/45" />
            <input
              type="search"
              placeholder="Search services..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-full border border-[#E5D9CD] bg-white py-2 pl-9 pr-4 text-xs text-[#302520] focus:border-[#C5A16B] focus:outline-none"
            />
          </div>

          <select
            value={publishFilter}
            onChange={(e) => setPublishFilter(e.target.value as 'all' | 'published' | 'draft')}
            className="rounded-full border border-[#E5D9CD] bg-white px-4 py-2 text-xs text-[#302520] focus:border-[#C5A16B] focus:outline-none"
          >
            <option value="all">All Status</option>
            <option value="published">Published Only</option>
            <option value="draft">Draft / Unpublished</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() =>
            setEditing({
              ...EMPTY_FORM,
              display_order: services.length + 1,
            })
          }
          className="inline-flex items-center gap-2 rounded-full bg-[#302520] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F5F0] hover:bg-[#B98278]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Service</span>
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-[#C5A16B]/50 bg-white px-4 py-3 text-xs text-[#302520]">
          {message}
        </div>
      )}

      {editing && (
        <form onSubmit={handleSave} className="luxury-card rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#E5D9CD] pb-3">
            <h2 className="font-serif text-2xl font-medium text-[#302520]">
              {editing.id ? 'Edit Service' : 'New Makeup Service'}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs uppercase tracking-wider text-[#302520]/65 hover:text-[#302520]"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#302520]">
                Service Name *
              </label>
              <input
                required
                value={editing.title}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    title: e.target.value,
                    slug: editing.id ? editing.slug : slugify(e.target.value),
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#302520]">
                Category
              </label>
              <select
                value={editing.category_id}
                onChange={(e) => setEditing({ ...editing, category_id: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
              >
                <option value="">Unassigned</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name} ({cat.is_published ? 'Published' : 'Draft'})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#302520]">
                Optional Price Label
              </label>
              <input
                placeholder="e.g., Custom Quote or ₹18,000"
                value={editing.price_label}
                onChange={(e) => setEditing({ ...editing, price_label: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#302520]">
                Session Note (Optional)
              </label>
              <input
                placeholder="e.g., Includes saree draping"
                value={editing.duration_note}
                onChange={(e) => setEditing({ ...editing, duration_note: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#302520]">
                Display Order
              </label>
              <input
                type="number"
                value={editing.display_order}
                onChange={(e) =>
                  setEditing({ ...editing, display_order: Number(e.target.value) || 0 })
                }
                className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-[#302520]">
              Short Summary
            </label>
            <input
              value={editing.short_description}
              onChange={(e) => setEditing({ ...editing, short_description: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-[#302520]">
              Full Description *
            </label>
            <textarea
              required
              rows={4}
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
            />
          </div>

          <ImageUploaderField
            label="Service Image"
            bucket="services"
            folder="catalog"
            value={editing.image_url}
            onChange={(url, path) =>
              setEditing({
                ...editing,
                image_url: url,
                storage_path: path === undefined ? editing.storage_path : path,
              })
            }
          />

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#302520]">
              <input
                type="checkbox"
                checked={editing.is_published}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
                className="h-4 w-4 accent-[#302520]"
              />
              <span>Publish publicly on website</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#302520]">
              <input
                type="checkbox"
                checked={editing.is_featured}
                onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
                className="h-4 w-4 accent-[#302520]"
              />
              <span>Feature on homepage</span>
            </label>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-[#E5D9CD] px-6 py-2.5 text-xs uppercase tracking-wider"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-full bg-[#302520] px-6 py-2.5 text-xs font-medium uppercase tracking-wider text-white hover:bg-[#B98278]"
            >
              {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Save Service</span>
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <p className="text-sm text-[#302520]/70">Loading services...</p>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredServices.map((item, idx) => (
            <div
              key={item.id}
              className="luxury-card flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-4 min-w-0">
                <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E5D9CD] bg-[#EBD9D7]/30">
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-xl font-medium text-[#302520]">
                      {item.title}
                    </h3>
                    <span
                      className={
                        item.is_published
                          ? 'rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-900'
                          : 'rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-900'
                      }
                    >
                      {item.is_published ? 'Published' : 'Unpublished Draft'}
                    </span>
                    {item.is_featured && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#EBD9D7] px-2.5 py-0.5 text-[10px] font-medium text-[#302520]">
                        <Star className="h-3 w-3 fill-[#C5A16B] text-[#C5A16B]" />
                        Featured
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#302520]/70 line-clamp-2">
                    {item.short_description || item.description}
                  </p>
                  {item.price_label && (
                    <p className="mt-1 text-xs font-medium text-[#B98278]">{item.price_label}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  title="Move up"
                  onClick={() => void handleReorder(idx, -1)}
                  className="rounded-lg border border-[#E5D9CD] p-2 hover:border-[#C5A16B]"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Move down"
                  onClick={() => void handleReorder(idx, 1)}
                  className="rounded-lg border border-[#E5D9CD] p-2 hover:border-[#C5A16B]"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleTogglePublish(item)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5D9CD] px-3 py-1.5 text-xs hover:border-[#C5A16B]"
                >
                  {item.is_published ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>Unpublish</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      <span>Publish</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      id: item.id,
                      category_id: item.category_id || '',
                      title: item.title,
                      slug: item.slug,
                      short_description: item.short_description || '',
                      description: item.description,
                      price_label: item.price_label || '',
                      duration_note: item.duration_note || '',
                      image_url: item.image_url || '',
                      storage_path: item.storage_path || null,
                      is_featured: item.is_featured,
                      is_published: item.is_published,
                      display_order: item.display_order,
                    })
                  }
                  className="rounded-lg border border-[#E5D9CD] p-2 hover:border-[#C5A16B]"
                  aria-label="Edit service"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(item)}
                  className="rounded-lg border border-[#E5D9CD] p-2 text-rose-700 hover:border-rose-300"
                  aria-label="Delete service"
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
