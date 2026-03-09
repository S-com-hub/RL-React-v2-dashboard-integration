import { AffiliateType, AffiliateStatus, AffiliateTier } from '@listerassister/rl-design-library';

export interface AffiliatePublicModel {
    id?: number;
    created_at? : Date;
    updated_at? : Date;
    first_name? : string;
    last_name? : string;
    name? : string;
    email? : string;
    phone? : string;
    affiliate_link? : string;
    referral_count? : number;
    order_count? : number;
    market_id? : number;
    market? : any;
    headshot? : string;
    brokerage_icon? : string;
    brokerage_id? : number;
    brokerage_name? : string;
    title_company_id? : number;
    title_company_icon? : string;
    title_company_name? : string;
    address? : string;
    state? : string;
    city? : string;
    zipcode? : string;
    is_login_enabled? : boolean;
    password? : string;
}

export interface AffiliateModel extends AffiliatePublicModel {
    affiliate_type?: AffiliateType;
    affiliate_status?: AffiliateStatus;
    affiliate_tier?: AffiliateTier;
    credits_earned? : number;
    credits_used? : number;
    credits_pending? : number;
    credit_balance? : number;
    credit_cap? : number;
    average_order_value? : number;
    total_order_value? : number;
    customer_id? : number;
    customer? : any;
    brokerage? : any;
    title_company? : any;
    is_deleted? : boolean;
    password? : string;
    password_hash? : string;
    is_login_enabled? : boolean;
}
