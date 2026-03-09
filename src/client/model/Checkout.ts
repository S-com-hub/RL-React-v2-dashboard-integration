export interface CardDetails {
  opp_data?: null | any;
  first_name?: string;
  last_name?: string;
  remember_payment?: string | null | any;
  is_primary?: number;
}

export interface BillingAddress {
  address?: string;
  city?: string;
  state?: string;
  zipcode?: string;
}

export interface AdditionalOrderItem {
  product_id?: number;
  qty?: number;
  price?: number;
  description?: string;
  code?: string;
  meta?: any;
  product_variant_id?: number;
  time?: number;
}

export interface Listing {
  address?: string;
  unit_number?: string;
  city?: string;
  state?: string;
  zip_code?: number;
  square_footage?: number;
  list_price?: number;
  access_type?: string;
  access_info?: string;
  access_special?: string;
  contact_selection?: string;
  contact_name?: string;
  contact_phone?: string;
  contact_email?: string;
  access_date?: string|null;
  access_time?: string;
  post_install_date?: string |null;
  post_install_day?: string ;
  access_time_date_more_important?: string;
  occupancy?: string;
  gate_code?: string;
  alarm_code?: string;
  dog_exists?: string | null | any;
  bath_number?: number;
  mls_number?: number;
  community_name?: string;
  amenities_access?: string;
  property_type?: string;
  building_number?: string;
  sale_type?: string;
  is_hires?: string | null | any;
  mls_enter?: string;
  is_flyer_enabled?: boolean;
  is_website_enabled?: boolean;
  bed_number?: number;
  rider_text?: string;
  marketing_alt?: string;
  manual_gps?: string;
  headline?: string;
  mls_other_agent_username?: string;
  mls_other_agent_password?: string;
  order_on_behalf_of?: string;
  source?: string;
}

export interface InventoryInstruction {
  invType?: string,
  description?: string
}

export interface Lockbox {
  type?: string;
  qty?: number;
  customer_id?: number
}

export interface Sign {
  sign_id?: number;
  qty?: number;
}
export interface Post {
  post_type?: string;
  qty?: number;
  color?: string;
}

export interface Rider {
  rider_id?: number;
  qty?: number;
  preference?: string;
}

export interface RentalRider {
  rider_id?: number;
  qty?: number;
  preference?: string;
}
export interface PaymentDetails {
  card_details?: CardDetails;
  payment_profile_id?: string;
  billing_address?: BillingAddress;
}

export interface MarketingItem {
  selected?: boolean;
  type?: string;
  id?: any;
}
export interface CheckoutModel {
  payment_details?: PaymentDetails;
  total?: number;
  time?: number;
  market_id?: number;
  discount_code?: null | any;
  credits_used?: number;
  credit_value?: number;
  package_id?: number;
  square_foot?: number;
  distance_charge?: number;
  zip_code?: string;
  additional_order_items?: AdditionalOrderItem[];
  package_order_items?: AdditionalOrderItem[];
  listing?: Listing;
  lockbox?: { items: Lockbox[]; call_to_client_to_inventory_pickup: boolean };
  post?: Post[];
  sign?: { items: Sign[]; call_to_client_to_inventory_pickup: boolean };
  rider?: { items: Rider[]; call_to_client_to_inventory_pickup: boolean };
  rental_riders?: {items: RentalRider[]};
  inventoryInstructions?: InventoryInstruction[];
  market_material?: {
    banner?: MarketingItem[];
    flyer?: MarketingItem[];
    door_hanger?: MarketingItem[];
    single_property_website?: MarketingItem[];
    print_and_delivery?: { selected?: any };
  };
  package_has_post?: boolean;
  send_confirmation_to_occupant?: boolean;
  contact_occupant_to_schedule?: boolean;
  parent_listing_id?:number;
  key_transfer_service_note?: string;
}
