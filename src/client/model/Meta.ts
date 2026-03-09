export interface MetaModel {
  color?: string;
  additionalCost?: number;
  tracks?: {
    track_id: any;
    track_name: string;
    voice_over: boolean;
    duration: number;
  }[];
  hue?: string;
  theme?: string;
  name?: string;
  rooms?: { roomIndex?: number; room_name: string }[];
  print_and_delivery?: string;
  mls?: {
    mls_entry_option?: string;
    mls_type?: string;
    mls_username?: string;
    mls_password?: string;
    mls_other_agent_username?: string;
    mls_other_agent_password?: string;
    mls_upload?: any;
  };
  co_lister?: {
    mls_under_id?: string;
    mls_under_name?: string;
  };
  public_remarks?: {
    pr_description?: string;
  }
}

export interface MetaCheckoutModel {
  videos?: {
    id: string;
    name: string;
    duration: string;
  }[];
  images?: {
    value?: string;
  }[];
  fields: { [key: string]: string }[];
  additionalCost?: number;
}
