export interface GeoDivision {
  id: number;
  name: string;
  code?: string | null;
  levelOrder: number;
  parentId?: number | null;
}

export interface GeoLevel {
  id: number;
  name: string;
  order: number;
  leaf: boolean;
}

export interface CreateDivisionRequest {
  name: string;
  code?: string | null;
  countryIso: string;
  levelId: number;
  parentId: number | null;
}

export interface UpdateDivisionRequest {
  name: string;
  code?: string | null;
}

export interface CreateLevelRequest {
  name: string;
  order: number;
  leaf: boolean;
}

export interface UpdateLevelRequest {
  name: string;
  order: number;
  leaf: boolean;
}
