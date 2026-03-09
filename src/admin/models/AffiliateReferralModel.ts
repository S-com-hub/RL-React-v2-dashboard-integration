import { ReferralStatus } from '../../enums/referral-status.enum';   
import { ReferralMilestone } from '../../enums/referral-milestone.enum'; 

export interface AffiliateReferralModel {
    id?: number;
    affiliate_id? : number;
    affiliate : any;
    customer_id? : number;
    customer? : any;
    customer_label? : string;
    registered_date? : Date;
    first_order_date? : Date;
    last_order_date? : Date;
    orders? : number;
    average_order_value? : number;
    total_order_value? : number;
    referral_status?: ReferralStatus;
    referral_milestone? : ReferralMilestone;
}
