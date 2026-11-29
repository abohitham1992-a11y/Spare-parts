/*
# Initialize Spare Parts Management schema

1. Purpose
   Persistent backend for the Spare Parts Management web app.
   Replaces the in-memory demo data with real, RLS-protected tables.

2. New Tables
   - categories          : part categories (bearing, gear, pump, ...) with AR/EN names
   - warehouse_locations : warehouse / rack locations with AR/EN names
   - spare_parts         : the part master. unique internal id, part number,
                           manufacturer number, SP number, category, location,
                           AR/EN name + description, stock, unit, criticality.
   - part_images         : multiple images per spare part (url + caption).
   - external_requests   : external SP requests with full workflow fields.
   - local_requests      : local requests with full workflow fields.
   - request_attachments : files attached to either request type (polymorphic via request_type).
   - inventory_movements : stock in/out movement log per part.

3. Security
   - This is a no-sign-in (single-tenant) app: the frontend uses the anon key
     for its entire lifetime. Every policy lists `TO anon, authenticated` and
     uses `USING (true)` / `WITH CHECK (true)` because the data is intentionally
     shared across the org. This is documented and intentional, not a shortcut.
   - RLS enabled on every table.
   - Grants: SELECT/INSERT/UPDATE/DELETE to `anon, authenticated` on all tables.
   - No auth.users dependency, no user_id columns.

4. Notes
   - `spare_parts.sp_number` is the unique internal SP id (requested by user).
   - `spare_parts.part_number` and `manufacturer_number` are separate fields.
   - Both AR and EN names/descriptions are stored on the part row.
   - part_images supports many images per part (1:N).
   - request_attachments is polymorphic: request_type ∈ {'external','local'}.
   - Status is an enum text check constraint shared by both request tables.
   - Seed data: 8 categories, 6 locations, and 12 parts mirroring the prior demo data,
     so the existing UI shows real rows immediately. Stable ids are assigned explicitly
     so future migrations can reference them.
*/

-- ---------- categories ----------
CREATE TABLE IF NOT EXISTS categories (
  id text PRIMARY KEY,
  key text NOT NULL UNIQUE,
  name_ar text NOT NULL,
  name_en text NOT NULL,
  sort_order int NOT NULL DEFAULT 0
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON categories TO anon, authenticated;

DROP POLICY IF EXISTS "categories_select" ON categories;
CREATE POLICY "categories_select" ON categories FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "categories_insert" ON categories;
CREATE POLICY "categories_insert" ON categories FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "categories_update" ON categories;
CREATE POLICY "categories_update" ON categories FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "categories_delete" ON categories;
CREATE POLICY "categories_delete" ON categories FOR DELETE TO anon, authenticated USING (true);

-- ---------- warehouse_locations ----------
CREATE TABLE IF NOT EXISTS warehouse_locations (
  id text PRIMARY KEY,
  name_ar text NOT NULL,
  name_en text NOT NULL,
  sort_order int NOT NULL DEFAULT 0
);

ALTER TABLE warehouse_locations ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON warehouse_locations TO anon, authenticated;

DROP POLICY IF EXISTS "locations_select" ON warehouse_locations;
CREATE POLICY "locations_select" ON warehouse_locations FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "locations_insert" ON warehouse_locations;
CREATE POLICY "locations_insert" ON warehouse_locations FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "locations_update" ON warehouse_locations;
CREATE POLICY "locations_update" ON warehouse_locations FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "locations_delete" ON warehouse_locations;
CREATE POLICY "locations_delete" ON warehouse_locations FOR DELETE TO anon, authenticated USING (true);

-- ---------- spare_parts ----------
CREATE TABLE IF NOT EXISTS spare_parts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sp_number text NOT NULL UNIQUE,
  part_number text NOT NULL,
  manufacturer_number text NOT NULL,
  factory_number text,
  name_ar text NOT NULL,
  name_en text NOT NULL,
  description_ar text,
  description_en text,
  category_id text REFERENCES categories(id) ON DELETE RESTRICT,
  location_id text REFERENCES warehouse_locations(id) ON DELETE SET NULL,
  stock int NOT NULL DEFAULT 0,
  min_stock int NOT NULL DEFAULT 0,
  unit_ar text NOT NULL DEFAULT 'قطعة',
  unit_en text NOT NULL DEFAULT 'pcs',
  criticality text NOT NULL DEFAULT 'low' CHECK (criticality IN ('low','medium','high')),
  last_updated date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE spare_parts ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON spare_parts TO anon, authenticated;

DROP POLICY IF EXISTS "parts_select" ON spare_parts;
CREATE POLICY "parts_select" ON spare_parts FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "parts_insert" ON spare_parts;
CREATE POLICY "parts_insert" ON spare_parts FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "parts_update" ON spare_parts;
CREATE POLICY "parts_update" ON spare_parts FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "parts_delete" ON spare_parts;
CREATE POLICY "parts_delete" ON spare_parts FOR DELETE TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_parts_part_number ON spare_parts(part_number);
CREATE INDEX IF NOT EXISTS idx_parts_manufacturer_number ON spare_parts(manufacturer_number);
CREATE INDEX IF NOT EXISTS idx_parts_sp_number ON spare_parts(sp_number);
CREATE INDEX IF NOT EXISTS idx_parts_category ON spare_parts(category_id);

-- ---------- part_images ----------
CREATE TABLE IF NOT EXISTS part_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  part_id uuid NOT NULL REFERENCES spare_parts(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  caption text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE part_images ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON part_images TO anon, authenticated;

DROP POLICY IF EXISTS "images_select" ON part_images;
CREATE POLICY "images_select" ON part_images FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "images_insert" ON part_images;
CREATE POLICY "images_insert" ON part_images FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "images_update" ON part_images;
CREATE POLICY "images_update" ON part_images FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "images_delete" ON part_images;
CREATE POLICY "images_delete" ON part_images FOR DELETE TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_part_images_part ON part_images(part_id);

-- ---------- external_requests ----------
CREATE TABLE IF NOT EXISTS external_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_number text NOT NULL UNIQUE,
  request_date date NOT NULL DEFAULT CURRENT_DATE,
  sp_number text,
  part_number text,
  part_name_ar text,
  part_name_en text,
  manufacturer_part_number text,
  requested_quantity int NOT NULL DEFAULT 1,
  department text,
  supplier text,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','review','approved','supplying','completed','rejected')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE external_requests ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON external_requests TO anon, authenticated;

DROP POLICY IF EXISTS "ext_select" ON external_requests;
CREATE POLICY "ext_select" ON external_requests FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "ext_insert" ON external_requests;
CREATE POLICY "ext_insert" ON external_requests FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "ext_update" ON external_requests;
CREATE POLICY "ext_update" ON external_requests FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "ext_delete" ON external_requests;
CREATE POLICY "ext_delete" ON external_requests FOR DELETE TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_ext_status ON external_requests(status);
CREATE INDEX IF NOT EXISTS idx_ext_number ON external_requests(request_number);
CREATE INDEX IF NOT EXISTS idx_ext_date ON external_requests(request_date);

-- ---------- local_requests ----------
CREATE TABLE IF NOT EXISTS local_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_number text NOT NULL UNIQUE,
  request_date date NOT NULL DEFAULT CURRENT_DATE,
  sp_number text,
  part_number text,
  part_name_ar text,
  part_name_en text,
  requested_quantity int NOT NULL DEFAULT 1,
  department text,
  local_supplier text,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','review','approved','supplying','completed','rejected')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE local_requests ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON local_requests TO anon, authenticated;

DROP POLICY IF EXISTS "loc_select" ON local_requests;
CREATE POLICY "loc_select" ON local_requests FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "loc_insert" ON local_requests;
CREATE POLICY "loc_insert" ON local_requests FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "loc_update" ON local_requests;
CREATE POLICY "loc_update" ON local_requests FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "loc_delete" ON local_requests;
CREATE POLICY "loc_delete" ON local_requests FOR DELETE TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_loc_status ON local_requests(status);
CREATE INDEX IF NOT EXISTS idx_loc_number ON local_requests(request_number);
CREATE INDEX IF NOT EXISTS idx_loc_date ON local_requests(request_date);

-- ---------- request_attachments ----------
CREATE TABLE IF NOT EXISTS request_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_type text NOT NULL CHECK (request_type IN ('external','local')),
  request_id uuid NOT NULL,
  file_url text NOT NULL,
  file_name text,
  content_type text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE request_attachments ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON request_attachments TO anon, authenticated;

DROP POLICY IF EXISTS "att_select" ON request_attachments;
CREATE POLICY "att_select" ON request_attachments FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "att_insert" ON request_attachments;
CREATE POLICY "att_insert" ON request_attachments FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "att_update" ON request_attachments;
CREATE POLICY "att_update" ON request_attachments FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "att_delete" ON request_attachments;
CREATE POLICY "att_delete" ON request_attachments FOR DELETE TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_att_request ON request_attachments(request_type, request_id);

-- ---------- inventory_movements ----------
CREATE TABLE IF NOT EXISTS inventory_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  part_id uuid NOT NULL REFERENCES spare_parts(id) ON DELETE CASCADE,
  movement_type text NOT NULL CHECK (movement_type IN ('in','out','adjust')),
  quantity int NOT NULL,
  reason text,
  reference text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE inventory_movements ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON inventory_movements TO anon, authenticated;

DROP POLICY IF EXISTS "mov_select" ON inventory_movements;
CREATE POLICY "mov_select" ON inventory_movements FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "mov_insert" ON inventory_movements;
CREATE POLICY "mov_insert" ON inventory_movements FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "mov_update" ON inventory_movements;
CREATE POLICY "mov_update" ON inventory_movements FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "mov_delete" ON inventory_movements;
CREATE POLICY "mov_delete" ON inventory_movements FOR DELETE TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_mov_part ON inventory_movements(part_id);

-- ---------- seed categories ----------
INSERT INTO categories (id, key, name_ar, name_en, sort_order) VALUES
  ('cat-bearing','bearing','محامل','Bearings',1),
  ('cat-gear','gear','تروس','Gears',2),
  ('cat-pump','pump','مضخات','Pumps',3),
  ('cat-valve','valve','صمامات','Valves',4),
  ('cat-motor','motor','محرّكات','Motors',5),
  ('cat-filter','filter','فلاتر','Filters',6),
  ('cat-seal','seal','أوارد','Seals',7),
  ('cat-belt','belt','أحزمة','Belts',8)
ON CONFLICT (id) DO NOTHING;

-- ---------- seed warehouse locations ----------
INSERT INTO warehouse_locations (id, name_ar, name_en, sort_order) VALUES
  ('loc-a12','المستودع A — الرف 12','Warehouse A — Rack 12',1),
  ('loc-a13','المستودع A — الرف 13','Warehouse A — Rack 13',2),
  ('loc-a18','المستودع A — الرف 18','Warehouse A — Rack 18',3),
  ('loc-a19','المستودع A — الرف 19','Warehouse A — Rack 19',4),
  ('loc-a03','المستودع A — الرف 03','Warehouse A — Rack 03',5),
  ('loc-b04','المستودع B — الرف 04','Warehouse B — Rack 04',6),
  ('loc-b07','المستودع B — الرف 07','Warehouse B — Rack 07',7),
  ('loc-b22','المستودع B — الرف 22','Warehouse B — Rack 22',8),
  ('loc-b23','المستودع B — الرف 23','Warehouse B — Rack 23',9),
  ('loc-c09','المستودع C — الرف 09','Warehouse C — Rack 09',10),
  ('loc-c10','المستودع C — الرف 10','Warehouse C — Rack 10',11),
  ('loc-c15','المستودع C — الرف 15','Warehouse C — Rack 15',12)
ON CONFLICT (id) DO NOTHING;

-- ---------- seed spare parts (mirrors prior demo data) ----------
INSERT INTO spare_parts
  (id, sp_number, part_number, manufacturer_number, factory_number, name_ar, name_en, description_ar, description_en, category_id, location_id, stock, min_stock, unit_ar, unit_en, criticality, last_updated)
VALUES
  ('11111111-0001-4000-8000-000000000001','SP-0001','BR-6205-2RS','MFR-100245','MFR-100245','محمل كروي عمودي 6205','Ball Bearing 6205-2RS','محمل كروي مختوم ذو وجهين، مناسب للأحمال المتوسطة والعالية السرعة في المراوح والمضخات.','Sealed deep-groove ball bearing for medium loads and high-speed fans and pumps.','cat-bearing','loc-a12',142,15,'قطعة','pcs','high','2026-11-24'),
  ('11111111-0002-4000-8000-000000000002','SP-0002','GR-H250-MOD3','MFR-200118','MFR-200118','ترس حلزوني 250 مم مودول 3','Helical Gear Ø250 Mod 3','ترس حلزوني فولاذي مسبك بزاوية 20°، يُستخدم في صناديق التروس الصناعية.','Cast-steel helical gear, 20° pressure angle, for industrial gearboxes.','cat-gear','loc-b04',28,10,'قطعة','pcs','medium','2026-11-21'),
  ('11111111-0003-4000-8000-000000000003','SP-0003','PM-CPX50-3PH','MFR-300872','MFR-300872','مضخة طرد مركزي 50 ملم ثلاثية الأوجه','Centrifugal Pump 50mm 3-Phase','مضخة طرد مركزي بمدخل ومخرج 50 ملم، تعمل على محرك ثلاثي الأوجه 5.5 كيلوواط.','Centrifugal pump with 50mm ports, driven by a 5.5 kW 3-phase motor.','cat-pump','loc-a18',7,5,'وحدة','unit','high','2026-11-26'),
  ('11111111-0004-4000-8000-000000000004','SP-0004','VL-BSV-DN80','MFR-400519','MFR-400519','صمام فراشة DN80','Butterfly Valve DN80','صمام فراشة بمقبض يدوي، قطر DN80، جسم حديد زهر ومقعد EPDM.','Manual butterfly valve, DN80, cast-iron body with EPDM seat.','cat-valve','loc-c09',64,10,'قطعة','pcs','low','2026-11-19'),
  ('11111111-0005-4000-8000-000000000005','SP-0005','MT-7.5KW-4P','MFR-500333','MFR-500333','محرك كهربائي 7.5 كيلوواط 4 أقطاب','Electric Motor 7.5kW 4-Pole','محرك تحريضي ثلاثي الأوجه 7.5 كيلوواط، 1450 دورة/دقيقة، حماية IP55.','3-phase induction motor, 7.5 kW, 1450 rpm, IP55 protection.','cat-motor','loc-b22',3,3,'وحدة','unit','high','2026-11-27'),
  ('11111111-0006-4000-8000-000000000006','SP-0006','FT-AYR-200MIC','MFR-600741','MFR-600741','فلتر هواء 200 ميكرون','Air Filter 200 Micron','فلتر هواء حلقي بدرجة ترشيح 200 ميكرون، مناسب لضواغط الهواء الصناعية.','Inline air filter, 200 micron rating, for industrial air compressors.','cat-filter','loc-a03',210,20,'قطعة','pcs','low','2026-11-18'),
  ('11111111-0007-4000-8000-000000000007','SP-0007','SL-ORING-NBR80','MFR-700210','MFR-700210','حلقة O من NBR مقاس 80','O-Ring NBR Size 80','حلقة O مطاطية من مادة NBR مقاومة للزيت، قطر داخلي 80 ملم.','Oil-resistant NBR O-ring, 80mm inner diameter.','cat-seal','loc-c15',540,30,'قطعة','pcs','medium','2026-11-25'),
  ('11111111-0008-4000-8000-000000000008','SP-0008','BL-TMX-V4580','MFR-800906','MFR-800906','حزام توقيت V مقاس 4580','Timing Belt V-4580','حزام توقيت مطاطي مقوى بألياف زجاجية، طول 4580 ملم، لمحاور النقل.','Fiberglass-reinforced timing belt, 4580mm length, for conveyor shafts.','cat-belt','loc-b07',16,8,'قطعة','pcs','medium','2026-11-22'),
  ('11111111-0009-4000-8000-000000000009','SP-0009','BR-6308-2RS','MFR-100311','MFR-100311','محمل كروي عمودي 6308','Ball Bearing 6308-2RS','محمل كروي مختوم للأحمال الثقيلة في خطوط الإنتاج وآلات النقل.','Sealed ball bearing for heavy loads in production lines and conveyors.','cat-bearing','loc-a13',9,10,'قطعة','pcs','high','2026-11-26'),
  ('11111111-0010-4000-8000-000000000010','SP-0010','VL-GBV-DN50','MFR-400122','MFR-400122','صمام بوابة DN50','Gate Valve DN50','صمام بوابة بيد عجلة، قطر DN50، جسم من الفولاذ الكربوني.','Wheel-handled gate valve, DN50, carbon-steel body.','cat-valve','loc-c10',31,10,'قطعة','pcs','low','2026-11-20'),
  ('11111111-0011-4000-8000-000000000011','SP-0011','PM-DBL-DI32','MFR-300445','MFR-300445','مضخة حجاب ثنائية DN32','Diaphragm Pump DN32','مضخة حجاب هوائية ثنائية بموانع DN32 لنقل المواد الكيميائية.','Double-diaphragm air pump, DN32 ports, for chemical transfer.','cat-pump','loc-a19',0,2,'وحدة','unit','high','2026-11-17'),
  ('11111111-0012-4000-8000-000000000012','SP-0012','MT-15KW-2P','MFR-500778','MFR-500778','محرك كهربائي 15 كيلوواط 2 قطب','Electric Motor 15kW 2-Pole','محرك تحريضي 15 كيلوواط، 2900 دورة/دقيقة، تبريد ذاتي بمراوح.','Induction motor, 15 kW, 2900 rpm, self-ventilated.','cat-motor','loc-b23',2,2,'وحدة','unit','high','2026-11-27')
ON CONFLICT (id) DO NOTHING;
