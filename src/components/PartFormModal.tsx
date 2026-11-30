import { useEffect, useRef, useState } from 'react';
import { useI18n } from '@/i18n/I18nContext';
import { Modal } from '@/components/Modal';
import { Field, TextInput, TextArea, Select } from '@/components/FormFields';
import { useToast } from '@/components/Toast';
import { Upload, X, ImageIcon } from 'lucide-react';
import {
  createSparePart,
  updateSparePart,
  addPartImage,
  deletePartImage,
  uploadPartImage,
  fetchPartImages,
} from '@/lib/api';
import { generateSpNumber } from '@/lib/sequence';
import type { SparePartWithRelations, SparePartInput, CategoryRow, LocationRow, PartImageRow, Criticality } from '@/types';

interface PartFormModalProps {
  open: boolean;
  part: SparePartWithRelations | null;
  categories: CategoryRow[];
  locations: LocationRow[];
  onClose: () => void;
  onSaved: () => void;
}

interface ImagePreview {
  file?: File;
  url: string;
  existingId?: string;
}

export function PartFormModal({ open, part, categories, locations, onClose, onSaved }: PartFormModalProps) {
  const { t, tr } = useI18n();
  const { success, error } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [saving, setSaving] = useState(false);
  const [images, setImages] = useState<ImagePreview[]>([]);
  const [existingImages, setExistingImages] = useState<PartImageRow[]>([]);
  const [removedImageIds, setRemovedImageIds] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [autoSpNumber, setAutoSpNumber] = useState('');

  const isEdit = !!part;

  const [form, setForm] = useState<SparePartInput>(emptyForm);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setRemovedImageIds([]);
    if (part) {
      setForm({
        sp_number: part.sp_number,
        part_number: part.part_number,
        manufacturer_number: part.manufacturer_number,
        factory_number: part.factory_number ?? '',
        name_ar: part.name_ar,
        name_en: part.name_en,
        description_ar: part.description_ar ?? '',
        description_en: part.description_en ?? '',
        category_id: part.category_id ?? '',
        location_id: part.location_id ?? '',
        stock: part.stock,
        min_stock: part.min_stock,
        unit_ar: part.unit_ar,
        unit_en: part.unit_en,
        price: part.price,
        currency: part.currency ?? '',
        criticality: part.criticality,
      });
      fetchPartImages(part.id).then((imgs) => {
        setExistingImages(imgs);
        setImages(imgs.map((i) => ({ url: i.image_url, existingId: i.id })));
      });
    } else {
      setForm(emptyForm);
      setImages([]);
      setExistingImages([]);
      generateSpNumber()
        .then((n) => {
          setAutoSpNumber(n);
          setForm((f) => ({ ...f, sp_number: n }));
        })
        .catch(() => {});
    }
  }, [open, part]);

  const update = <K extends keyof SparePartInput>(key: K, value: SparePartInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: '' }));
  };

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.name_en.trim()) e.name_en = t(tr.parts.requiredField);
    if (!form.sp_number.trim()) e.sp_number = t(tr.parts.requiredField);
    if (!form.part_number.trim()) e.part_number = t(tr.parts.requiredField);
    if (form.stock < 0) e.stock = t(tr.parts.requiredField);
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const newImages: ImagePreview[] = [];
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      newImages.push({ file, url: URL.createObjectURL(file) });
    });
    setImages((prev) => [...prev, ...newImages]);
  };

  const removeImage = (index: number) => {
    setImages((prev) => {
      const img = prev[index];
      if (img.existingId) {
        setRemovedImageIds((ids) => [...ids, img.existingId!]);
      }
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      let partId: string;
      if (isEdit && part) {
        await updateSparePart(part.id, form);
        partId = part.id;
      } else {
        const created = await createSparePart(form);
        partId = created.id;
      }

      // Remove deleted existing images
      for (const imgId of removedImageIds) {
        await deletePartImage(imgId);
      }

      // Upload new images (those with a file)
      const newImages = images.filter((img) => img.file);
      for (const img of newImages) {
        if (!img.file) continue;
        const url = await uploadPartImage(img.file);
        await addPartImage(partId, url);
      }

      success(t(tr.toast.saved));
      onSaved();
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      error(`${t(tr.toast.createFailed)}: ${msg}`);
    } finally {
      setSaving(false);
    }
  };

  const footer = (
    <>
      <button
        onClick={onClose}
        className="px-4 py-2.5 rounded-lg text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
      >
        {t(tr.parts.cancel)}
      </button>
      <button
        onClick={handleSave}
        disabled={saving}
        className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-50 transition-colors"
      >
        {saving ? t(tr.common.loading) : t(tr.parts.save)}
      </button>
    </>
  );

  return (
    <Modal
      open={open}
      title={isEdit ? t(tr.parts.editPartTitle) : t(tr.parts.addPartTitle)}
      onClose={onClose}
      footer={footer}
      size="xl"
    >
      <div className="space-y-4">
        {/* Image upload section */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            {t(tr.parts.images)}
          </label>
          <div
            className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center hover:border-brand-400 transition-colors cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFiles(e.dataTransfer.files);
            }}
          >
            <Upload className="w-6 h-6 mx-auto text-slate-400 mb-1" />
            <p className="text-xs text-slate-500">{t(tr.parts.uploadImages)}</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
          </div>

          {/* Image previews */}
          {images.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {images.map((img, i) => (
                <div key={i} className="relative w-20 h-20 group">
                  <img
                    src={img.url}
                    alt=""
                    className="w-full h-full object-cover rounded-lg border border-slate-200"
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeImage(i);
                    }}
                    className="absolute top-0.5 end-0.5 w-5 h-5 rounded-full bg-rose-500 text-white grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
          {images.length === 0 && (
            <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
              <ImageIcon className="w-3.5 h-3.5" />
              {t(tr.parts.noImages)}
            </p>
          )}
        </div>

        {/* Form fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label={t(tr.parts.partNameEn)} required error={errors.name_en}>
            <TextInput
              value={form.name_en}
              onChange={(e) => update('name_en', e.target.value)}
              placeholder="Ball Bearing 6205-2RS"
            />
          </Field>

          <Field label={t(tr.parts.descArShort)}>
            <TextArea
              value={form.description_ar ?? ''}
              onChange={(e) => update('description_ar', e.target.value)}
              rows={2}
              placeholder="وصف القطعة بالعربية"
            />
          </Field>

          <Field label={t(tr.parts.sapMaterialNumber)} required error={errors.sp_number}>
            <TextInput
              value={form.sp_number}
              onChange={(e) => update('sp_number', e.target.value)}
              placeholder={autoSpNumber || 'SP-0001'}
            />
          </Field>

          <Field label={t(tr.parts.partNumberShort)} required error={errors.part_number}>
            <TextInput
              value={form.part_number}
              onChange={(e) => update('part_number', e.target.value)}
              placeholder="BR-6205-2RS"
            />
          </Field>

          <Field label={t(tr.parts.manufacturerNumber)}>
            <TextInput
              value={form.manufacturer_number}
              onChange={(e) => update('manufacturer_number', e.target.value)}
              placeholder="MFR-100245"
            />
          </Field>

          <Field label={t(tr.parts.storageLocation)}>
            <Select
              value={form.location_id ?? ''}
              onChange={(e) => update('location_id', e.target.value || null)}
            >
              <option value="">{t(tr.parts.selectLocation)}</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name_ar} — {loc.name_en}
                </option>
              ))}
            </Select>
          </Field>

          <Field label={t(tr.parts.partPrice)}>
            <TextInput
              type="number"
              step="0.01"
              value={form.price ?? ''}
              onChange={(e) => update('price', e.target.value ? parseFloat(e.target.value) : null)}
              placeholder="0.00"
            />
          </Field>

          <Field label={t(tr.parts.currency)}>
            <TextInput
              value={form.currency ?? ''}
              onChange={(e) => update('currency', e.target.value || null)}
              placeholder="SAR / USD / EUR"
            />
          </Field>

          <Field label={t(tr.parts.category)}>
            <Select
              value={form.category_id ?? ''}
              onChange={(e) => update('category_id', e.target.value || null)}
            >
              <option value="">{t(tr.parts.selectCategory)}</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name_ar} — {cat.name_en}
                </option>
              ))}
            </Select>
          </Field>

          <Field label={t(tr.parts.criticality)}>
            <Select
              value={form.criticality}
              onChange={(e) => update('criticality', e.target.value as Criticality)}
            >
              <option value="low">{t(tr.criticality.low)}</option>
              <option value="medium">{t(tr.criticality.medium)}</option>
              <option value="high">{t(tr.criticality.high)}</option>
            </Select>
          </Field>

          <Field label={t(tr.parts.availableQty)} error={errors.stock}>
            <TextInput
              type="number"
              min="0"
              value={form.stock}
              onChange={(e) => update('stock', parseInt(e.target.value) || 0)}
            />
          </Field>

          <Field label={t(tr.parts.minStockLevel)}>
            <TextInput
              type="number"
              min="0"
              value={form.min_stock}
              onChange={(e) => update('min_stock', parseInt(e.target.value) || 0)}
            />
          </Field>
        </div>
      </div>
    </Modal>
  );
}

const emptyForm: SparePartInput = {
  sp_number: '',
  part_number: '',
  manufacturer_number: '',
  factory_number: '',
  name_ar: '',
  name_en: '',
  description_ar: '',
  description_en: '',
  category_id: null,
  location_id: null,
  stock: 0,
  min_stock: 0,
  unit_ar: 'قطعة',
  unit_en: 'pcs',
  price: null,
  currency: '',
  criticality: 'low',
};
