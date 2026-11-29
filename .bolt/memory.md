# Project memory

## Product intent & audience

- **Product**: Spare Parts Management — professional industrial spare parts management web app for companies.
- **Audience**: Corporate/industrial users managing spare parts inventory.
- **Scope (current)**: Dashboard + parts catalog pages only; demo data; no real data or SAP integration yet.
- **Future-ready**: Data layer isolated (`fetchParts`) to swap in SAP S/4HANA OData later without UI changes.

## Brand personality & voice

- Professional, modern, enterprise-grade — inspired by SAP and Power BI aesthetics.
- Bilingual: Arabic (default, RTL) and English (LTR) with language toggle.
- Clear, data-dense but clean; dashboard-driven information design.

## Visual design & UX direction

- **Palette**: Dark blue base with turquoise accents (SAP/Power BI inspired).
- **Typography**: Cairo for Arabic, Inter for English.
- **Components**: Soft-shadow cards, KPI stat cards, bar/pie chart visuals, data tables, modal detail views.
- **Layout**: Fixed sidebar on desktop, drawer on mobile; top header with language toggle.
- **Icons**: lucide-react. Part images: crafted SVG illustrations (Pexels unavailable in sandbox).
- **Responsive**: Fully responsive mobile → large desktop.
- **Patterns**: Advanced search bar (part no/name/factory no/location/description) + category & criticality filters; card grid with detail modal; image-search button with placeholder panel (feature stubbed).

## Decisions, constraints & rationale

- In-memory demo data (12 parts) structured to match SAP material master fields (MATNR/WERKS/LGORT) for future integration.
- No Supabase env present; no backend — demo data only per user request.
- No real data, no SAP connection in current phase.
- Non-implemented routes (Search, Reports, SAP, Settings) are placeholder pages for later.
- Project stack: Vite + React + JSX + Tailwind + lucide-react; `@/` path alias for `src/`.

## Open questions & assumptions

- SAP S/4HANA integration approach (OData service endpoints, auth) not yet specified — deferred.
- Image search implementation method (e.g. visual similarity, AI model) not yet defined.
- Persistence target (Supabase or other) undecided for when moving beyond demo data.
- Charting currently hand-built; may need a chart library if requirements grow.