export interface CustomPackageModel {
  id?: number;
  code?: string;
  name?: string;
  price?: number;
  category_id?: number | null;
  customer_id?: number | null;
  brokerage_id?: number | null;
  parent_package_id?: number | null;
  products?: number[];
  product_varients?: any;
  brokerage?: any;
  agent?: any;
  onBehalf?:any
  market?:any
}
