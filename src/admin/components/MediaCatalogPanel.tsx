import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Search,
  Star,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { GALLERY_CATEGORIES } from '@/config/business';
import {
  adminDeleteGalleryImage,
  adminFetchGallery,
  adminSaveGalleryImage,
} from '@/services/adminService';
import { uploadStudioImage } from '@/services/storageService';
import type { GalleryCategory, GalleryImage } from '@/types/database';

interface MediaCatalogPanelProps {
  mode: 'gallery' | 'portfolio';
}

export function MediaCatalogPanel({ mode }: MediaCatalogPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [items, setItems] = useState<GalleryImage[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [uploadCategory, setUploadCategory] = useState<GalleryCategory>('Bridal');
  const [publishOnUpload, setPublishOnUpload] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [editing, setEditing] = useState<GalleryImage | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const load = async () => {
    setIsLoading(true);
    try {
      const data = await adminFetchGallery();
      setItems(data);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const displayedItems = useMemo(() => {
    return items.filter((item) => {
      if (mode === 'portfolio' && !item.is_portfolio) return false;
      const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
      const matchesSearch =
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.description || '').toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [items, mode, categoryFilter, searchTerm]);

  const handleMultiUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setIsUploading(true);
    setStatusMessage('');
    let uploadedCount = 0;

    try {
      const files = Array.from(fileList);
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        const uploaded = await uploadStudioImage(file, 'portfolio', 'lookbook');
        const readableTitle =
          file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ').trim() ||
          `${uploadCategory} Makeup Look`;

        await adminSaveGalleryImage({
          title: readableTitle,
          category: uploadCategory,
          image_url: uploaded.publicUrl,
          storage_path: uploaded.storagePath,
          alt_text: `${readableTitle} — Poomagal Makeover Artist Coimbatore`,
          is_featured: mode === 'portfolio',
          is_portfolio: true,
          is_published: publishOnUpload,
          display_order: items.length + i + 1,
        });
        uploadedCount += 1;
      }
      await load();
      setStatusMessage(`Uploaded ${uploadedCount} image${uploadedCount === 1 ? '' : 's'} cleanly.`);
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setIsSaving(true);
    try {
      await adminSaveGalleryImage(editing);
      setEditing(null);
      await load();
      setStatusMessage('Image details updated.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReorder = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= displayedItems.length) return;
    const current = displayedItems[index];
    const swap = displayedItems[targetIdx];
    await Promise.all([
      adminSaveGalleryImage({ ...current, display_order: swap.display_order }),
      adminSaveGalleryImage({ ...swap, display_order: current.display_order }),
    ]);
    await load();
  };

  return (
    <div className="space-y-6">
      {/* Multi-Image Upload Card */}
      <div className="luxury-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-serif text-2xl font-medium text-[#302520]">
              {mode === 'portfolio' ? 'Upload Portfolio Photography' : 'Upload Studio Gallery Photos'}
            </h2>
            <p className="mt-1 text-xs text-[#302520]/70">
              Select one or multiple JPG, PNG, WebP, or AVIF images (up to 5 MB each). Uploaded
              permanently to Supabase Storage.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value as GalleryCategory)}
              className="rounded-full border border-[#E5D9CD] bg-[#F8F5F0] px-4 py-2 text-xs text-[#302520]"
            >
              {GALLERY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <label className="inline-flex items-center gap-1.5 text-xs text-[#302520]">
              <input
                type="checkbox"
                checked={publishOnUpload}
                onChange={(e) => setPublishOnUpload(e.target.checked)}
                className="h-4 w-4 accent-[#302520]"
              />
              <span>Publish immediately</span>
            </label>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={(e) => void handleMultiUpload(e.target.files)}
              className="hidden"
            />
            <button
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full bg-[#302520] px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-white hover:bg-[#B98278] disabled:opacity-60"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="h-4 w-4" />
                  <span>Upload Photos</span>
                </>
              )}
            </button>
          </div>
        </div>

        {statusMessage && (
          <p className="rounded-xl bg-[#F8F5F0] px-4 py-2.5 text-xs text-[#302520]">
            {statusMessage}
          </p>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#302520]/45" />
            <input
              type="search"
              placeholder="Search titles or descriptions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-full border border-[#E5D9CD] bg-white py-2 pl-9 pr-4 text-xs"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-full border border-[#E5D9CD] bg-white px-4 py-2 text-xs"
          >
            <option value="All">All Categories</option>
            {GALLERY_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <span className="text-xs text-[#302520]/65">{displayedItems.length} photo(s)</span>
      </div>

      {/* Edit Modal / Inline Form */}
      {editing && (
        <form onSubmit={handleSaveEdit} className="luxury-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5D9CD] pb-3">
            <h3 className="font-serif text-2xl font-medium">Edit Image Details</h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs uppercase text-[#302520]/65"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider">Title *</label>
              <input
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider">Category</label>
              <select
                value={editing.category}
                onChange={(e) =>
                  setEditing({ ...editing, category: e.target.value as GalleryCategory })
                }
                className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2 text-sm"
              >
                {GALLERY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider">Alt Text</label>
              <input
                value={editing.alt_text || ''}
                onChange={(e) => setEditing({ ...editing, alt_text: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider">
                Display Order
              </label>
              <input
                type="number"
                value={editing.display_order}
                onChange={(e) =>
                  setEditing({ ...editing, display_order: Number(e.target.value) || 0 })
                }
                className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider">
              Description
            </label>
            <textarea
              rows={2}
              value={editing.description || ''}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="inline-flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={editing.is_published}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
                className="h-4 w-4 accent-[#302520]"
              />
              <span>Published publicly</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={editing.is_portfolio}
                onChange={(e) => setEditing({ ...editing, is_portfolio: e.target.checked })}
                className="h-4 w-4 accent-[#302520]"
              />
              <span>Include in Portfolio page</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={editing.is_featured}
                onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
                className="h-4 w-4 accent-[#302520]"
              />
              <span>Feature on Homepage</span>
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
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      )}

      {/* Grid */}
      {isLoading ? (
        <p className="text-sm text-[#302520]/70">Loading media items...</p>
      ) : displayedItems.length === 0 ? (
        <div className="luxury-card rounded-2xl p-10 text-center text-sm text-[#302520]/70">
          No studio images uploaded yet. Upload genuine makeover photos above to display them on the
          website.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {displayedItems.map((item, idx) => (
            <div key={item.id} className="luxury-card flex flex-col overflow-hidden rounded-2xl">
              <div className="relative aspect-[4/3] overflow-hidden bg-[#EBD9D7]/30">
                <img
                  src={item.image_url}
                  alt={item.alt_text || item.title}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#302520]">
                  {item.category}
                </span>
                <span
                  className={
                    item.is_published
                      ? 'absolute right-3 top-3 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-900'
                      : 'absolute right-3 top-3 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-semibold text-amber-900'
                  }
                >
                  {item.is_published ? 'Published' : 'Hidden'}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                <div>
                  <h3 className="font-serif text-xl font-medium text-[#302520]">{item.title}</h3>
                  {item.description && (
                    <p className="mt-1 text-xs text-[#302520]/70 line-clamp-2">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5D9CD]/70 pt-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      title="Move earlier"
                      onClick={() => void handleReorder(idx, -1)}
                      className="rounded-lg border border-[#E5D9CD] p-1.5 hover:border-[#C5A16B]"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Move later"
                      onClick={() => void handleReorder(idx, 1)}
                      className="rounded-lg border border-[#E5D9CD] p-1.5 hover:border-[#C5A16B]"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Toggle featured"
                      onClick={() =>
                        void adminSaveGalleryImage({ ...item, is_featured: !item.is_featured }).then(
                          load
                        )
                      }
                      className="rounded-lg border border-[#E5D9CD] p-1.5 hover:border-[#C5A16B]"
                    >
                      <Star
                        className={
                          item.is_featured
                            ? 'h-3.5 w-3.5 fill-[#C5A16B] text-[#C5A16B]'
                            : 'h-3.5 w-3.5 text-[#302520]/50'
                        }
                      />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        void adminSaveGalleryImage({
                          ...item,
                          is_published: !item.is_published,
                        }).then(load)
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-[#E5D9CD] px-2.5 py-1 text-[11px]"
                    >
                      {item.is_published ? (
                        <EyeOff className="h-3 w-3" />
                      ) : (
                        <Eye className="h-3 w-3" />
                      )}
                      <span>{item.is_published ? 'Hide' : 'Publish'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(item)}
                      className="rounded-lg border border-[#E5D9CD] p-1.5"
                      aria-label="Edit image"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete "${item.title}" permanently?`)) {
                          void adminDeleteGalleryImage(item).then(load);
                        }
                      }}
                      className="rounded-lg border border-[#E5D9CD] p-1.5 text-rose-700"
                      aria-label="Delete image"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
