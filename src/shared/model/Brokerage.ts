import { LocationInfoObject } from "./Location";

export interface BrokerageModel {
  id?: string;
  first_name?: string;
  last_name?: string;
  name?: string;
  icon?: string;
  website?: string;
  phone?: string;
  email?: string;
  brokerageAddress?: LocationInfoObject;
  market_id?: any;
  city?: string;
  state?: string;
  notificationEmails?: string[];
  intent?: string;
  type?: string;
  zip_code?: string;
  discount?: any[];
  packages?: any[];
  address?: string;
  markets?:any
  email_contact_id?:any;
  customer_email_id?:any;
  contact_id?:any;
}
