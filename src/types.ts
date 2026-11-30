export type CategoryKey =
  | 'bearing'
  | 'gear'
  | 'pump'
  | 'valve'
  | 'motor'
  | 'filter'
  | 'seal'
  | 'belt';

export type Criticality = 'low' | 'medium' | 'high';

export type RequestStatus = 'new' | 'review' | 'approved' | 'supplying' | 'completed' | 'rejected';

export type Language = 'ar' | 'en';

// ---------- DB row types ----------

export interface CategoryRow {
  id: string;
  key: CategoryKey;
  name_ar: string;
  name_en: string;
  sort_order: number;
}

export interface LocationRow {
  id: string;
  name_ar: string;
  name_en: string;
  sort_order: number;
}

export interface PartImageRow {
  id: string;
  part_id: string;
  image_url: string;
  caption: string | null;
  sort_order: number;
  created_at: string;
}

export interface SparePartRow {
  id: string;
  sp_number: string;
  part_number: string;
  manufacturer_number: string;
  factory_number: string | null;
  name_ar: string;
  name_en: string;
  description_ar: string | null;
  description_en: string | null;
  category_id: string | null;
  location_id: string | null;
  stock: number;
  min_stock: number;
  unit_ar: string;
  unit_en: string;
  price: number | null;
  currency: string | null;
  criticality: Criticality;
  last_updated: string;
  created_at: string;
}

export interface ExternalRequestRow {
  id: string;
  request_number: string;
  request_date: string;
  sp_number: string | null;
  part_number: string | null;
  part_name_ar: string | null;
  part_name_en: string | null;
  manufacturer_part_number: string | null;
  requested_quantity: number;
  department: string | null;
  supplier: string | null;
  status: RequestStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface LocalRequestRow {
  id: string;
  request_number: string;
  request_date: string;
  sp_number: string | null;
  part_number: string | null;
  part_name_ar: string | null;
  part_name_en: string | null;
  requested_quantity: number;
  department: string | null;
  local_supplier: string | null;
  status: RequestStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface RequestAttachmentRow {
  id: string;
  request_type: 'external' | 'local';
  request_id: string;
  file_url: string;
  file_name: string | null;
  content_type: string | null;
  created_at: string;
}

export interface InventoryMovementRow {
  id: string;
  part_id: string;
  movement_type: 'in' | 'out' | 'adjust';
  quantity: number;
  reason: string | null;
  reference: string | null;
  created_at: string;
}

// ---------- Backward-compatible alias for the old in-memory SparePart type ----------
// The old UI imported `SparePart` from here. Now that the app uses the DB
// layer, everything should use `SparePartWithRelations` instead. This alias
// keeps old imports compiling during the transition.
export type SparePart = SparePartWithRelations;

// ---------- UI-facing composite types (with joined relations) ----------

export interface SparePartWithRelations extends SparePartRow {
  category?: CategoryRow | null;
  location?: LocationRow | null;
  images?: PartImageRow[];
}

// ---------- form payload types ----------

export interface SparePartInput {
  sp_number: string;
  part_number: string;
  manufacturer_number: string;
  factory_number: string | null;
  name_ar: string;
  name_en: string;
  description_ar: string | null;
  description_en: string | null;
  category_id: string | null;
  location_id: string | null;
  stock: number;
  min_stock: number;
  unit_ar: string;
  unit_en: string;
  price: number | null;
  currency: string | null;
  criticality: Criticality;
}

export interface ExternalRequestInput {
  request_number: string;
  request_date: string;
  sp_number: string | null;
  part_number: string | null;
  part_name_ar: string | null;
  part_name_en: string | null;
  manufacturer_part_number: string | null;
  requested_quantity: number;
  department: string | null;
  supplier: string | null;
  status: RequestStatus;
  notes: string | null;
}

export interface LocalRequestInput {
  request_number: string;
  request_date: string;
  sp_number: string | null;
  part_number: string | null;
  part_name_ar: string | null;
  part_name_en: string | null;
  requested_quantity: number;
  department: string | null;
  local_supplier: string | null;
  status: RequestStatus;
  notes: string | null;
}
