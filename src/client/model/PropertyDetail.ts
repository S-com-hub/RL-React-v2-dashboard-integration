export interface PropertyDetailModel {
  mls_entry_option?: string;
  access_appointment?: any;
  mls_username?: string;
  mls_password?: string;
  mls_other_agent_username?: string;
  mls_other_agent_password?: string;
  mls_type?: string;
  mls_sale_rent_option?: string;
  isCoLister?: string;
  mls_co_lister?: {
    co_lister_username: string;
    co_lister_password: string;
  };
  mls_public_remarks?:{
    pr_description: string;
  }
  mls_description?: string;
  prop_on_behalf?: string;
  prop_primary_contact_behalf?: string;
  primary_contact_name?: string;
  primary_contact_email?: string;
  primary_contact_id?: any;
  primary_contact_phone?: string;
  primary_contact_type?: any;
  order_only_contact?: boolean;
  order_only_primary?: boolean;
  order_only_contact_name?: string;
  order_only_contact_email?: string;
  order_only_contact_phone?: string;
  order_only_contact_type?: any;
  property_address?: string;
  unit?: string;
  city?: string;
  state?: string;
  zip_code?: any;
  direction_description?: string;
  lat?: number;
  lng?: number;
  prop_list_price?: number;
  prop_beds?: number;
  prop_baths?: number;
  square_foot?: any;
  market?: any;
  market_id?: number;

  lockbox_code?: string | any;
  access_gate_code?: string;
  access_prop_info?: string;
  access_cbs_code?: string;
  access_same_day_code?: string;
  access_alarm_code?: string;
  access_gate_code_dropdown?: string;
  access_alarm_code_dropdown?: string;
  access_occupancy?: string;
  access_prop_type?: string;
  access_accessor?: string;
  access_pets?: any;
  send_appointment_confirmation?: boolean;
  occupant_name?: string;
  occupant_phone?: string;
  occupant_email?: string;
  parcel_number?: number;
  access_access_date?: any;
  access_access_date_unix?: any;
  access_post_sign_lock?: string;
  access_special_instructions?: string;
  mlsAndMMIncluded?: any;
  appointment_confirmation?: string;
  access_access_time_choice_1?: string
  access_access_time_choice_2?: string;
  post_install_day?:string;
  post_install_date?:string;
  occupancy?:string;

  send_appt_confirm_to_occupant?:boolean;
  contact_occupant_to_schedule?:boolean;
  parent_listing_id?:number;
  key_transfer_dropdown?:string;
  key_transfer_from_dropdown?:string;
  key_transfer_other?:string;
  key_transfer_from_other?:string;
  key_transfer_service_note?:string;
  key_transfer_instructions?:string;
  access_door_code?: string;
}
