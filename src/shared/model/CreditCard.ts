
export interface CreditCardModel {
    order: {
        amount?: number;
    }

    cardDetails: {
        rememberPayment?: string
        is_primary: number
        first_name?: string
        last_name?: string
        oppData?: string
    }
    billing_address: {
        address?: string,
        city?: string,
        state?: string,
        zipcode?: string,
    }
}
