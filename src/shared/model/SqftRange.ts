export interface SqftRangeModel {
  id: number;
  square_foot_range: string;
  min_range?: number;
  max_range?: number;
  is_deleted?: boolean;
  type?: number;
}
