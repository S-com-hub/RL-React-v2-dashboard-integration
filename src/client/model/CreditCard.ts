export interface CardDetails {
  card_number?: any;
  cvv?: string;
  card_code?: any;
  cc_options: string;
  month?: any;
  year?: any;
  make_primary?: boolean;
  remember_payment?:boolean;
  is_primary?: any;
  first_name?: string
  last_name?: string
  full_name?: string;
}

export interface BillingDetails {
  address?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  full_name?: string;
}

export interface CreditCardModel {
  card_details?: CardDetails;
  billing_details?: BillingDetails;
  new_card?: boolean;
}
