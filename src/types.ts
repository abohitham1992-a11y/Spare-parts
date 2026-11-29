export type Category =
  | 'bearing'
  | 'gear'
  | 'pump'
  | 'valve'
  | 'motor'
  | 'filter'
  | 'seal'
  | 'belt';

export interface SparePart {
  id: string;
  partNumber: string;
  factoryNumber: string;
  nameAr: string;
  nameEn: string;
  category: Category;
  locationAr: string;
  locationEn: string;
  descriptionAr: string;
  descriptionEn: string;
  stock: number;
  unitAr: string;
  unitEn: string;
  criticality: 'low' | 'medium' | 'high';
  lastUpdated: string;
}

export type Language = 'ar' | 'en';
