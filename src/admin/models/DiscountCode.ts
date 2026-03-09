export interface DiscountCodeModel {
  id?: number;
  admin_id?: number;
  onBehalf?: any;
  amount?: any;
  recurrent?: any;
  products?: any[];
  packageProduct?: any[];
  is_straight?: any;
  code?: string;
  market?:any
  market_id?: number;
  agent?: any;
  brokerage?: any;
  title_company?: any;
  discount_code?: string;
  discountedPrice?: number;
  customer_id?: number;
  customer?: any;
  recurring?: number;
  brokerage_id?: number;
  title_company_id?: number;
  usage?: string;
  expire_time?: any;
  expire_ts?: any;
  package_product_variant_discount?: any[];
  package_product_variant_list?: any[];
  product_variant_list?: any[];
  product_variant_discount?: any[];
  status?: any;
  titleCompany?: any;
  startDate?: string;
  services?: {
    serviceName: string;
    unit: string;
    market: string;
    currentPrice: number;
  }[];
  is_common?: any;
  has_invoice_discount?: any;
  invoice_discount_amount?: any;
}
