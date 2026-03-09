export interface InventoryPickupModel {
  property_address?: string;
  unit?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  direction_description?: string;
  lat?: number;
  lng?: number;
  customer_id?: number;
  instructions?: string;
  date?: any;
  time?: string;
  sign_qty?: number,
  lockbox_qty?: number,
  rider_qty?: number,
  other?:string,
  access_time?:string,
  access_access_time_choice_1?:string,
  access_access_time_choice_2?:string
}
