import type { Language } from '@/types';

export const translations = {
  appName: { ar: 'إدارة قطع الغيار', en: 'Spare Parts Management' },
  appShort: { ar: 'قطع الغيار', en: 'SPM' },

  nav: {
    dashboard: { ar: 'لوحة التحكم', en: 'Dashboard' },
    parts: { ar: 'قطع الغيار', en: 'Parts Catalog' },
    search: { ar: 'البحث', en: 'Search' },
    reports: { ar: 'التقارير', en: 'Reports' },
    sap: { ar: 'ربط SAP', en: 'SAP Connection' },
    settings: { ar: 'الإعدادات', en: 'Settings' },
  },

  dashboard: {
    title: { ar: 'لوحة التحكم', en: 'Dashboard' },
    subtitle: {
      ar: 'نظرة عامة على مخزون قطع الغيار الصناعية',
      en: 'Overview of industrial spare parts inventory',
    },
    totalParts: { ar: 'إجمالي القطع', en: 'Total Parts' },
    lowStock: { ar: 'مخزون منخفض', en: 'Low Stock' },
    critical: { ar: 'قطع حرجة', en: 'Critical Parts' },
    categories: { ar: 'التصنيفات', en: 'Categories' },
    stockByCategory: { ar: 'المخزون حسب التصنيف', en: 'Stock by Category' },
    criticalityDistribution: {
      ar: 'توزيع مستوى الأهمية',
      en: 'Criticality Distribution',
    },
    recentParts: { ar: 'أحدث القطع', en: 'Recent Parts' },
    viewAll: { ar: 'عرض الكل', en: 'View All' },
    inStock: { ar: 'متوفر', en: 'In Stock' },
    units: { ar: 'وحدة', en: 'units' },
  },

  parts: {
    title: { ar: 'قطع الغيار', en: 'Parts Catalog' },
    subtitle: {
      ar: 'تصفح وابحث في قاعدة بيانات قطع الغيار',
      en: 'Browse and search the spare parts database',
    },
    results: { ar: 'نتيجة', en: 'results' },
    noResults: {
      ar: 'لا توجد نتائج مطابقة',
      en: 'No matching results',
    },
    noResultsHint: {
      ar: 'جرّب تعديل البحث أو الفلاتر',
      en: 'Try adjusting your search or filters',
    },
    partNumber: { ar: 'رقم القطعة', en: 'Part No.' },
    factoryNumber: { ar: 'رقم المصنع', en: 'Factory No.' },
    location: { ar: 'الموقع', en: 'Location' },
    description: { ar: 'الوصف', en: 'Description' },
    category: { ar: 'التصنيف', en: 'Category' },
    stock: { ar: 'المخزون', en: 'Stock' },
    criticality: { ar: 'الأهمية', en: 'Criticality' },
    allCategories: { ar: 'كل التصنيفات', en: 'All Categories' },
    allCriticality: { ar: 'كل المستويات', en: 'All Levels' },
    searchPlaceholder: {
      ar: 'ابحث برقم القطعة، الاسم، أو رقم المصنع…',
      en: 'Search by part no., name, or factory no.…',
    },
    imageSearch: { ar: 'البحث بالصورة', en: 'Image Search' },
    imageSearchHint: {
      ar: 'قريباً — البحث عن القطع عبر رفع صورة',
      en: 'Coming soon — search parts by uploading an image',
    },
    clearFilters: { ar: 'مسح الفلاتر', en: 'Clear Filters' },
    details: { ar: 'التفاصيل', en: 'Details' },
    close: { ar: 'إغلاق', en: 'Close' },
    lastUpdated: { ar: 'آخر تحديث', en: 'Last Updated' },
    available: { ar: 'متوفر', en: 'Available' },
    outOfStock: { ar: 'غير متوفر', en: 'Out of Stock' },
  },

  categories: {
    bearing: { ar: 'محامل', en: 'Bearings' },
    gear: { ar: 'تروس', en: 'Gears' },
    pump: { ar: 'مضخات', en: 'Pumps' },
    valve: { ar: 'صمامات', en: 'Valves' },
    motor: { ar: 'محرّكات', en: 'Motors' },
    filter: { ar: 'فلاتر', en: 'Filters' },
    seal: { ar: 'أوارد', en: 'Seals' },
    belt: { ar: 'أحزمة', en: 'Belts' },
  },

  criticality: {
    low: { ar: 'منخفضة', en: 'Low' },
    medium: { ar: 'متوسطة', en: 'Medium' },
    high: { ar: 'عالية', en: 'High' },
  },

  common: {
    switchToEnglish: { ar: 'English', en: 'English' },
    switchToArabic: { ar: 'العربية', en: 'العربية' },
    menu: { ar: 'القائمة', en: 'Menu' },
    sapReady: { ar: 'جاهز لربط SAP S/4HANA', en: 'SAP S/4HANA Ready' },
    demoMode: { ar: 'وضع تجريبي', en: 'Demo Mode' },
  },
} as const;

export type TranslationKey = typeof translations;

export function t(key: { ar: string; en: string }, lang: Language): string {
  return key[lang];
}
