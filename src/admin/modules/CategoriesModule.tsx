import { useEffect, useState } from 'react';
import { Eye, EyeOff, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { slugify } from '@/lib/utils';
import {
  adminDeleteCategory,
  adminFetchCategories,
  adminSaveCategory,
} from '@/services/adminService';
import type { ServiceCategory } from '@/types/database';

export function CategoriesModule() {
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [editing, setEditing] = useState<{
    id?: string;
    name: string;
    slug: string;
    description: string;
    display_order: number;
    is_published: boolean;
  } | null>(null);

  const load = async () => {
    setIsLoading(true);
    try {
      setCategories(await adminFetchCategories());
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
      await adminSaveCategory({
        ...editing,
        slug: editing.slug.trim() || slugify(editing.name),
      });
      setEditing(null);
      await load();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() =>
            setEditing({
              name: '',
              slug: '',
              description: '',
              display_order: categories.length + 1,
              is_published: false,
            })
          }
          className="inline-flex items-center gap-2 rounded-full bg-[#302520] px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-white hover:bg-[#B98278]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Category</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="luxury-card rounded-2xl p-6 space-y-4">
          <h2 className="font-serif text-2xl font-medium">
            {editing.id ? 'Edit Category' : 'New Service Category'}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              required
              placeholder="Category Name"
              value={editing.name}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  name: e.target.value,
                  slug: editing.id ? editing.slug : slugify(e.target.value),
                })
              }
              className="rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
            />
            <input
              type="number"
              placeholder="Display order"
              value={editing.display_order}
              onChange={(e) =>
                setEditing({ ...editing, display_order: Number(e.target.value) || 0 })
              }
              className="rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Category description"
            value={editing.description}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            className="w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
          />
          <label className="inline-flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={editing.is_published}
              onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
              className="h-4 w-4 accent-[#302520]"
            />
            <span>Publish category publicly</span>
          </label>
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
              <span>Save Category</span>
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <p className="text-sm text-[#302520]/70">Loading categories...</p>
      ) : (
        <div className="space-y-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="luxury-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5"
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <h3 className="font-serif text-xl font-medium text-[#302520]">{cat.name}</h3>
                  <span
                    className={
                      cat.is_published
                        ? 'rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-900'
                        : 'rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-semibold text-amber-900'
                    }
                  >
                    {cat.is_published ? 'Published' : 'Draft'}
                  </span>
                </div>
                {cat.description && (
                  <p className="mt-1 text-xs text-[#302520]/70">{cat.description}</p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    void adminSaveCategory({ ...cat, is_published: !cat.is_published }).then(load)
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-[#E5D9CD] px-3 py-1.5 text-xs"
                >
                  {cat.is_published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{cat.is_published ? 'Unpublish' : 'Publish'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      id: cat.id,
                      name: cat.name,
                      slug: cat.slug,
                      description: cat.description || '',
                      display_order: cat.display_order,
                      is_published: cat.is_published,
                    })
                  }
                  className="rounded-lg border border-[#E5D9CD] p-2"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Delete category "${cat.name}"?`)) {
                      void adminDeleteCategory(cat.id).then(load);
                    }
                  }}
                  className="rounded-lg border border-[#E5D9CD] p-2 text-rose-700"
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
