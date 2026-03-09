import { PopOverModel } from "./PopOver";

export interface AddOnModel {
  icon?:any;
  ex_url?:string;
  new_price?: any;
  market_id?: any;
  ala_carte_price?: any;
  distance_charge?: any;
  is_wordpress_visible?: any;
  only_on_card?: any;
  initialPrice?: any;
  is_addon?: any;
  view_type?: string;
  discounted_price?: number;
  package_variant_id?: number;
  product_variant_id?: number;
  package_id?: number;
  parent_product_id?: number;
  parent_product?: any;
  button_action?: string;
  product_type?: any;
  is_essential?: boolean;
  special?: any;
  id?: number;
  code?: string;
  name?: any;
  description?: string;
  more_information?: string;
  nice_name?: string;
  is_featured?: any;
  isEssential?: any;
  price?: any;
  priceDescription?: string;
  popover?: PopOverModel;
  visibility?: boolean;
  checked?: boolean;
  images?: string[];
  market?: any;
  time?: number;
  unit?: any;
  price_unit?: string;
  time_unit?: string;
  squarefoot?: SqftModel;
  agentVisibility?: boolean;
  type?: string;
  addon_type_id?: any;
  show_price?: any;
  photographer_description?: any;
  has_sqft_pricing?: any;
  product_variant_price?: any[];
  product_variant_time?: any[];
  product_photos?: any[];
  // product_videos?: any[];
  square_foot_range?:any
  square_foot_range_time?: any;
  service_time?: any;
  flat_rate?: any;
  per_photo?: any;
  squarefoot_id?: any;
  discount?: any;
  sub_product?: any;
  sub_products?: any;
  product_videos?: any;
  item_max?: number;
  item_min?: number;
  sqft_range_id?: number;
  video?: any;
  productVariant?: {
    squarefoot_id?: any;
    market_id?: number;
    per_photo?: any;
    service_time?: number;
    price?: number;
    flat_rate?: any;
    product_servce_time?: number;
    time_flat_rate?: any;
    time_per_photo?: any;
    time_squarefoot_id?: any;
    productVariantTimeId?: number;
  };

  productVariantTime?: {
    squarefoot_id?: any;
    market_id?: number;
    per_photo?: any;
    service_time?: number;
    flat_rate?: any;
    product_servce_time?: number;
    time_flat_rate?: any;
    time_per_photo?: any;
    time_squarefoot_id?: any;
  };
}

export type AddOnType =
  | ""
  | "essential"
  | "featured"
  | "other"
  | "videography"
  | "photography"
  | "luxury";

export type AddOnUnitType = "flatFee" | "perPhoto" | "sqftRange";

export interface SqftModel {
  squarefoot_id: number;
  min_range: number;
  max_range: number;
  square_foot_range: string;
}

export interface UnitModel {}
