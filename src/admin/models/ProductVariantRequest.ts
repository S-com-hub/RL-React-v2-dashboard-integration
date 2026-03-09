export interface ProductVariantRequestModel {
  product_id?: number;
  squarefoot_id?: number;
  squarefoot_time_id?: number;
  package_id?: number | null;
  market_id?: number | null;
  per_photo?: any;
  discountedPrice?: number;
  service_time?: any;
  price?: any;
  flat_rate?: any;
  productVariantTimeId?: number;
  time_flat_rate?: any;
  time_per_photo?: any;
  item_max?: number;
  item_min?: number;
  sqft_range_id?: number ;
      
}
