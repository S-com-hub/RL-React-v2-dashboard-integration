import { AffiliateTransactionType } from '../../enums/affiliate-transaction-type.enum';
import { AffiliateTransactionStatus } from '../../enums/affiliate-transaction-status.enum';

export interface AffiliateTransactionModel {
    id?: number;
    affiliate_id? : number;
    affiliate : any;
    affiliate_label? : string;
    customer_id? : number;
    customer? : any;
    customer_label? : string;
    listing_id? : number;
    listing? : any;
    listing_label? : string;
    transaction_date? : Date;
    credits?: number;
    description?: string;
    transaction_type?: AffiliateTransactionType;
    transaction_type_label?: string;
    transaction_status?: AffiliateTransactionStatus;
    is_debit?: boolean;
}
