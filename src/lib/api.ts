import { supabase } from '@/lib/supabase';
import type {
  CategoryRow,
  LocationRow,
  PartImageRow,
  SparePartRow,
  SparePartInput,
  SparePartWithRelations,
  ExternalRequestRow,
  ExternalRequestInput,
  LocalRequestRow,
  LocalRequestInput,
  RequestAttachmentRow,
} from '@/types';

// ---------- categories & locations ----------

export async function fetchCategories(): Promise<CategoryRow[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order');
  if (error) throw error;
  return data ?? [];
}

export async function fetchLocations(): Promise<LocationRow[]> {
  const { data, error } = await supabase
    .from('warehouse_locations')
    .select('*')
    .order('sort_order');
  if (error) throw error;
  return data ?? [];
}

// ---------- spare parts ----------

export async function fetchSpareParts(): Promise<SparePartWithRelations[]> {
  const { data, error } = await supabase
    .from('spare_parts')
    .select('*, category:categories(*), location:warehouse_locations(*)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as SparePartWithRelations[];
}

export async function fetchSparePart(id: string): Promise<SparePartWithRelations | null> {
  const { data, error } = await supabase
    .from('spare_parts')
    .select('*, category:categories(*), location:warehouse_locations(*)')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return (data as SparePartWithRelations) ?? null;
}

export async function fetchPartImages(partId: string): Promise<PartImageRow[]> {
  const { data, error } = await supabase
    .from('part_images')
    .select('*')
    .eq('part_id', partId)
    .order('sort_order');
  if (error) throw error;
  return data ?? [];
}

export async function createSparePart(input: SparePartInput): Promise<SparePartRow> {
  const { data, error } = await supabase
    .from('spare_parts')
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateSparePart(id: string, input: Partial<SparePartInput>): Promise<SparePartRow> {
  const { data, error } = await supabase
    .from('spare_parts')
    .update({ ...input, last_updated: new Date().toISOString().slice(0, 10) })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteSparePart(id: string): Promise<void> {
  const { error } = await supabase.from('spare_parts').delete().eq('id', id);
  if (error) throw error;
}

export async function addPartImage(partId: string, imageUrl: string, caption?: string): Promise<PartImageRow> {
  const { data, error } = await supabase
    .from('part_images')
    .insert({ part_id: partId, image_url: imageUrl, caption: caption ?? null })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deletePartImage(imageId: string): Promise<void> {
  const { error } = await supabase.from('part_images').delete().eq('id', imageId);
  if (error) throw error;
}

/**
 * Upload an image file to Supabase Storage (bucket: part-images).
 * Falls back to a base64 data URL if storage upload fails (e.g. bucket
 * not configured), so images still work in the app.
 */
export async function uploadPartImage(file: File): Promise<string> {
  const ext = file.name.split('.').pop() ?? 'jpg';
  const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  try {
    const { data, error } = await supabase.storage
      .from('part-images')
      .upload(path, file, { contentType: file.type });
    if (error) throw error;
    const { data: urlData } = supabase.storage.from('part-images').getPublicUrl(data.path);
    if (urlData?.publicUrl) return urlData.publicUrl;
    throw new Error('No public URL returned');
  } catch {
    // Fallback: store as base64 data URL in the image_url column
    return fileToDataUrl(file);
  }
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Bulk insert spare parts (used by Excel import). Returns the created rows
 * and any error. Caller handles duplicate detection before calling.
 */
export async function bulkCreateSpareParts(
  inputs: SparePartInput[],
): Promise<{ success: SparePartRow[]; error: string | null }> {
  if (inputs.length === 0) return { success: [], error: null };
  const { data, error } = await supabase
    .from('spare_parts')
    .insert(inputs)
    .select();
  if (error) return { success: [], error: error.message };
  return { success: data ?? [], error: null };
}

/** Fetch all spare part numbers + sp_numbers for duplicate detection */
export async function fetchExistingPartKeys(): Promise<{ spNumbers: Set<string>; partNumbers: Set<string> }> {
  const { data, error } = await supabase.from('spare_parts').select('sp_number, part_number');
  if (error) throw error;
  const spNumbers = new Set<string>();
  const partNumbers = new Set<string>();
  (data ?? []).forEach((r: { sp_number: string; part_number: string }) => {
    spNumbers.add(r.sp_number.toLowerCase());
    partNumbers.add(r.part_number.toLowerCase());
  });
  return { spNumbers, partNumbers };
}

// ---------- external requests ----------

export async function fetchExternalRequests(): Promise<ExternalRequestRow[]> {
  const { data, error } = await supabase
    .from('external_requests')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createExternalRequest(input: ExternalRequestInput): Promise<ExternalRequestRow> {
  const { data, error } = await supabase
    .from('external_requests')
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateExternalRequest(id: string, input: Partial<ExternalRequestInput>): Promise<ExternalRequestRow> {
  const { data, error } = await supabase
    .from('external_requests')
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteExternalRequest(id: string): Promise<void> {
  const { error } = await supabase.from('external_requests').delete().eq('id', id);
  if (error) throw error;
}

// ---------- local requests ----------

export async function fetchLocalRequests(): Promise<LocalRequestRow[]> {
  const { data, error } = await supabase
    .from('local_requests')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createLocalRequest(input: LocalRequestInput): Promise<LocalRequestRow> {
  const { data, error } = await supabase
    .from('local_requests')
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateLocalRequest(id: string, input: Partial<LocalRequestInput>): Promise<LocalRequestRow> {
  const { data, error } = await supabase
    .from('local_requests')
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteLocalRequest(id: string): Promise<void> {
  const { error } = await supabase.from('local_requests').delete().eq('id', id);
  if (error) throw error;
}

// ---------- request attachments ----------

export async function fetchAttachments(
  requestType: 'external' | 'local',
  requestId: string,
): Promise<RequestAttachmentRow[]> {
  const { data, error } = await supabase
    .from('request_attachments')
    .select('*')
    .eq('request_type', requestType)
    .eq('request_id', requestId)
    .order('created_at');
  if (error) throw error;
  return data ?? [];
}

export async function addAttachment(
  requestType: 'external' | 'local',
  requestId: string,
  fileUrl: string,
  fileName?: string,
  contentType?: string,
): Promise<RequestAttachmentRow> {
  const { data, error } = await supabase
    .from('request_attachments')
    .insert({
      request_type: requestType,
      request_id: requestId,
      file_url: fileUrl,
      file_name: fileName ?? null,
      content_type: contentType ?? null,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteAttachment(attachmentId: string): Promise<void> {
  const { error } = await supabase.from('request_attachments').delete().eq('id', attachmentId);
  if (error) throw error;
}

// ---------- dashboard stats ----------

export interface DashboardStats {
  totalParts: number;
  totalUnits: number;
  lowStock: number;
  outOfStock: number;
  criticalParts: number;
  categoryCount: number;
  totalExternal: number;
  totalLocal: number;
  pendingRequests: number;
  completedRequests: number;
  byCategory: { key: string; name_ar: string; name_en: string; count: number; stock: number }[];
  byCriticality: { key: string; count: number }[];
}

export async function fetchDashboardStats(categories: CategoryRow[]): Promise<DashboardStats> {
  const [parts, ext, loc] = await Promise.all([
    fetchSpareParts(),
    fetchExternalRequests(),
    fetchLocalRequests(),
  ]);

  const lowStock = parts.filter((p) => p.stock > 0 && p.stock <= p.min_stock).length;
  const outOfStock = parts.filter((p) => p.stock === 0).length;
  const criticalParts = parts.filter((p) => p.criticality === 'high').length;
  const totalUnits = parts.reduce((s, p) => s + p.stock, 0);

  const byCategory = categories.map((c) => ({
    key: c.key,
    name_ar: c.name_ar,
    name_en: c.name_en,
    count: parts.filter((p) => p.category?.id === c.id).length,
    stock: parts.filter((p) => p.category?.id === c.id).reduce((s, p) => s + p.stock, 0),
  }));

  const byCriticality = [
    { key: 'high', count: parts.filter((p) => p.criticality === 'high').length },
    { key: 'medium', count: parts.filter((p) => p.criticality === 'medium').length },
    { key: 'low', count: parts.filter((p) => p.criticality === 'low').length },
  ];

  const all = [...ext, ...loc];
  const pendingRequests = all.filter((r) =>
    ['new', 'review', 'approved', 'supplying'].includes(r.status),
  ).length;
  const completedRequests = all.filter((r) => r.status === 'completed').length;

  return {
    totalParts: parts.length,
    totalUnits,
    lowStock,
    outOfStock,
    criticalParts,
    categoryCount: byCategory.filter((c) => c.count > 0).length,
    totalExternal: ext.length,
    totalLocal: loc.length,
    pendingRequests,
    completedRequests,
    byCategory,
    byCriticality,
  };
}
