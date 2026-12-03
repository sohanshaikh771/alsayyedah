"use client";

import React, { useState, useEffect } from "react";
import {
  listenCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  Category,
} from "@/lib/categories-firestore";
import ImageUploader from "@/components/ImageUploader";
import { Plus, Pencil, Trash2, X, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import ConfirmModal from "@/components/ConfirmModal";
import ModalDialog from "@/components/ModalDialog";

function toTitleCase(str: string): string {
  if (!str) return "";
  return str
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  // Form State
  const [name, setName] = useState<string>("");
  const [slug, setSlug] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [images, setImages] = useState<string[]>([]);
  const [order, setOrder] = useState<number>(0);
  const [active, setActive] = useState<boolean>(true);
  const [isSlugTouched, setIsSlugTouched] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);

  useEffect(() => {
    const unsubscribe = listenCategories((cats) => {
      setCategories(cats as Category[]);
      setLoading(false);
    });

    return () => {
      if (typeof unsubscribe === "function") {
        unsubscribe();
      }
    };
  }, []);

  const generateSlug = (val: string) => {
    return val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  };

  const resetForm = () => {
    setName("");
    setSlug("");
    setDescription("");
    setImages([]);
    setOrder(0);
    setActive(true);
    setIsSlugTouched(false);
    setEditingCategory(null);
  };

  const handleOpenAdd = () => {
    resetForm();
    setShowModal(true);
  };

  const handleOpenEdit = (category: Category) => {
    setEditingCategory(category);
    setName(category.name || "");
    setSlug(category.slug || "");
    setDescription(category.description || "");
    setImages(category.image ? [category.image] : []);
    setOrder(typeof category.order === "number" ? category.order : 0);
    setActive(Boolean(category.active));
    setIsSlugTouched(true);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    resetForm();
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setName(val);
    if (!isSlugTouched) {
      setSlug(generateSlug(val));
    }
  };

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsSlugTouched(true);
    setSlug(e.target.value);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error("Category name is required");
      return;
    }

    const finalSlug = generateSlug(slug.trim() || trimmedName);
    if (!finalSlug) {
      toast.error("Category slug is required");
      return;
    }

    const duplicate = categories.find(
      (cat) =>
        cat.slug.toLowerCase() === finalSlug.toLowerCase() &&
        cat.id !== editingCategory?.id
    );
    if (duplicate) {
      toast.error(`Slug "${finalSlug}" is already used by "${duplicate.name}". Please choose a unique slug.`);
      return;
    }

    const data = {
      name: trimmedName,
      slug: finalSlug,
      description: description.trim(),
      image: images[0] || "",
      order: Number(order) || 0,
      active: Boolean(active),
    };

    setSaving(true);
    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, data);
      } else {
        await createCategory(data);
      }
      toast.success("Category saved");
      handleCloseModal();
    } catch (error) {
      console.error("Error saving category:", error);
      toast.error("Failed to save category");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!categoryToDelete) return;

    try {
      setDeleting(true);
      await deleteCategory(categoryToDelete.id);
      setCategoryToDelete(null);
      toast("Category deleted", { icon: "🗑️" });
    } catch (error) {
      console.error("Error deleting category:", error);
      toast.error("Failed to delete category");
    } finally {
      setDeleting(false);
    }
  };

  // Toggle active status with optimistic UI update and Firestore sync
  const handleToggleActive = async (categoryId: string, currentStatus: boolean) => {
    const newStatus = !currentStatus;

    // 1. Optimistically update UI immediately
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId ? { ...cat, active: newStatus } : cat
      )
    );

    // 2. Persist to Firestore
    try {
      await updateCategory(categoryId, { active: newStatus });
      toast.success("Category status updated");
    } catch (error) {
      console.error("Error updating category status", error);
      toast.error("Failed to update status");

      // Revert optimistic update on failure
      setCategories((prev) =>
        prev.map((cat) =>
          cat.id === categoryId ? { ...cat, active: currentStatus } : cat
        )
      );
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-10">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-taupe tracking-tight">Categories</h1>
          <p className="text-sm text-taupe/70 mt-1">
            Manage your store&apos;s product categories and display order.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="bg-taupe text-cream px-5 py-2.5 rounded-md hover:bg-gold transition-all shadow-sm flex items-center gap-2 cursor-pointer self-start sm:self-auto font-medium text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="text-center py-20 bg-cream border border-sand rounded-xl shadow-xs">
          <Loader2 className="w-8 h-8 text-gold animate-spin mx-auto mb-3" />
          <p className="font-serif text-lg text-taupe">Loading categories...</p>
        </div>
      ) : categories.length === 0 ? (
        /* Empty State */
        <div className="text-center py-16 bg-cream border border-sand rounded-xl p-8 shadow-xs">
          <p className="font-serif text-xl text-taupe mb-2">No categories yet</p>
          <p className="text-sm text-taupe/60 mb-6 max-w-sm mx-auto">
            Create categories to organize your modest catalog and collections.
          </p>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="bg-taupe text-cream px-5 py-2.5 rounded-md hover:bg-gold transition-all shadow-sm inline-flex items-center gap-2 cursor-pointer font-medium text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Category</span>
          </button>
        </div>
      ) : (
        /* Category Cards List */
        <div className="space-y-3.5">
          {categories.map((category) => (
            <div
              key={category.id}
              className="bg-cream border border-sand rounded-xl p-3.5 sm:p-4 hover:shadow-md transition-all duration-300 flex items-center justify-between gap-4"
            >
              {/* Left Side: Image + Text (Name & Slug) */}
              <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                {/* Thumbnail */}
                <div className="w-14 h-18 sm:w-16 sm:h-20 rounded-lg bg-sand/50 border border-sand/70 flex items-center justify-center shrink-0 overflow-hidden shadow-2xs">
                  {category.image ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={category.image}
                      alt={category.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-serif text-2xl font-bold text-taupe/60 uppercase select-none">
                      {category.name ? category.name.charAt(0) : "C"}
                    </span>
                  )}
                </div>

                {/* Text: Name in Title Case & Slug */}
                <div className="min-w-0">
                  <h3 className="font-serif text-lg sm:text-xl text-taupe font-medium truncate">
                    {toTitleCase(category.name)}
                  </h3>
                  <div className="mt-1">
                    <span className="text-xs font-mono text-taupe/70 bg-beige border border-sand/50 px-2 py-0.5 rounded inline-block">
                      /{category.slug.toLowerCase()}
                    </span>
                  </div>
                  {category.description && (
                    <p className="text-xs text-taupe/60 mt-1 line-clamp-1 hidden sm:block max-w-xs md:max-w-md">
                      {category.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Right Side: Order Badge + Toggle + Edit/Delete Buttons */}
              <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
                {/* Order Badge */}
                <span
                  className="bg-cream border border-sand text-taupe text-xs px-3 py-1 rounded-md font-medium select-none shadow-2xs"
                  title={`Display Order: ${category.order ?? 0}`}
                >
                  Order: {category.order ?? 0}
                </span>

                {/* Custom Toggle Switch */}
                <div className="flex items-center">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(category.active)}
                    onClick={() =>
                      handleToggleActive(category.id, Boolean(category.active))
                    }
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                      category.active ? "bg-gold" : "bg-sand"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        category.active ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                {/* Circular Action Icons */}
                <div className="flex items-center gap-1">
                  {/* Edit */}
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(category)}
                    className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-beige text-taupe transition-colors duration-200 cursor-pointer"
                    title="Edit category"
                    aria-label="Edit category"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>

                  {/* Delete */}
                  <button
                    type="button"
                    onClick={() => setCategoryToDelete(category)}
                    className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-red-50 text-red-500 transition-colors duration-200 cursor-pointer"
                    title="Delete category"
                    aria-label="Delete category"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal for Add / Edit */}
      <ModalDialog
        open={showModal}
        onClose={() => {
          if (!saving) handleCloseModal();
        }}
        labelledBy="category-modal-title"
        allowLightDismiss={!saving}
        className="m-auto p-0 bg-cream rounded-xl w-[calc(100%-2rem)] max-w-lg max-h-[90vh] overflow-y-auto border border-sand shadow-xl backdrop:bg-black/40 backdrop:backdrop-blur-xs open:block"
      >
        <div className="p-6">
          {/* Modal Header */}
          <div className="flex items-center justify-between pb-4 border-b border-sand/60 mb-5">
            <div>
              <h2 id="category-modal-title" className="font-serif text-2xl text-taupe">
                {editingCategory ? "Edit Category" : "Add Category"}
              </h2>
                <p className="text-xs text-taupe/60 mt-0.5">
                  Configure collection details, banner image, and display sequence.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                className="text-taupe/60 hover:text-taupe transition-colors p-1.5 rounded-full hover:bg-beige cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSave} className="space-y-4">
              {/* Category Name */}
              <div>
                <label className="block text-xs font-semibold text-taupe mb-1">
                  Category Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={handleNameChange}
                  placeholder="e.g. Khimar"
                  required
                  className="w-full bg-white border border-sand rounded-lg px-3.5 py-2.5 text-sm text-taupe placeholder:text-taupe/40 focus:outline-none focus:border-gold transition-colors"
                />
              </div>

              {/* Slug */}
              <div>
                <label className="block text-xs font-semibold text-taupe mb-1">
                  Slug <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={handleSlugChange}
                  placeholder="khimar"
                  required
                  className="w-full bg-white border border-sand rounded-lg px-3.5 py-2.5 text-sm text-taupe font-mono placeholder:text-taupe/40 focus:outline-none focus:border-gold transition-colors"
                />
                <p className="text-[11px] text-taupe/60 mt-1">
                  URL slug for catalog routing (e.g. /shop?c=khimar).
                </p>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-taupe mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Elegant everyday khimar collection"
                  className="w-full bg-white border border-sand rounded-lg px-3.5 py-2.5 text-sm text-taupe placeholder:text-taupe/40 focus:outline-none focus:border-gold transition-colors"
                />
              </div>

              {/* Category Image */}
              <div>
                <label className="block text-xs font-semibold text-taupe mb-1.5">
                  Category Image
                </label>
                <ImageUploader
                  value={images}
                  onChange={setImages}
                  maxImages={1}
                />
              </div>

              {/* Display Order */}
              <div>
                <label className="block text-xs font-semibold text-taupe mb-1">
                  Display Order
                </label>
                <input
                  type="number"
                  value={order}
                  onChange={(e) => setOrder(parseInt(e.target.value, 10) || 0)}
                  className="w-full bg-white border border-sand rounded-lg px-3.5 py-2.5 text-sm text-taupe focus:outline-none focus:border-gold transition-colors"
                />
              </div>

              {/* Active Toggle Switch in Modal */}
              <div className="pt-2 flex items-center justify-between p-3 bg-beige/40 rounded-lg border border-sand/50">
                <div>
                  <span className="text-sm font-medium text-taupe block">
                    Active Status
                  </span>
                  <span className="text-xs text-taupe/60">
                    Visible in storefront navigation & filters
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={active}
                  onClick={() => setActive(!active)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                    active ? "bg-gold" : "bg-sand"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      active ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 mt-6 pt-3 justify-end border-t border-sand/50">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={saving}
                  className="border border-sand text-taupe px-4 py-2 rounded-lg hover:bg-beige transition-colors text-sm font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-taupe text-cream px-5 py-2 rounded-lg hover:bg-gold transition-colors text-sm font-medium cursor-pointer disabled:opacity-50 shadow-xs"
                >
                  {saving ? "Saving..." : "Save Category"}
                </button>
              </div>
            </form>
        </div>
      </ModalDialog>

      <ConfirmModal
        isOpen={Boolean(categoryToDelete)}
        title="Delete Category?"
        description={
          <>
            Remove category{" "}
            <span className="font-medium text-taupe">
              {categoryToDelete?.name || "this category"}
            </span>
            ? Products in this category will remain untouched.
          </>
        }
        confirmLabel="Yes, Delete Category"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setCategoryToDelete(null)}
      />
    </div>
  );
}
