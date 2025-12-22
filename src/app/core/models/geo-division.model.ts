export interface GeoDivision {
  id: number;
  name: string;
  code?: string | null;
  levelOrder: number;
  parentId?: number | null;
}
