export interface PackageProductVariantRequestModel {
  package_id?: number;
  web_position?:number
  brokerage_id?: number;
  parent_package_id?: number;
  products?: number[];
  category_id?: number;
  customer_id?: number;
  product_varients?: {
    price?: number;
    product_variant_id?: number;
    package_product_variant_id?: number;
  }[];
  code?: string;
  name?: string;
  price?: number;
  isSwap?: boolean;
}
