import * as Yup from "yup";
import { AffiliateModel } from "../../models/AffiliateModel";
import { numsOnly } from "../../../utils/TextFormat";
import { first } from "lodash";

export interface AffiliateForm extends AffiliateModel { }

export const AffiliateSchema = () => {
    return Yup.object({
        name: Yup.string().nullable(),
        first_name: Yup.string().nullable(),
        last_name: Yup.string().nullable(),
        market_id: Yup.number().required("Market is required"),
        email: Yup.string().nullable().email("Email is invalid"),
        phone: Yup.string()
            .nullable()
            .transform((value) => value ? numsOnly(value) : null)
            .matches(/^[0-9]*$/, "Phone number is not valid")
            .min(10, "Phone number must be at least 10 digits")
            .max(10, "Phone number must not exceed 10 digits"),
        affiliate_type: Yup.string().required("Please select a Affiliate Type"),
        affiliate_status: Yup.string().required("Please select a Affiliate Status"),
        affiliate_tier: Yup.string().required("Please select a Affiliate Tier"),
        customer_id: Yup.number().nullable(),
        title_company_id: Yup.number().nullable(),
        brokerage_id: Yup.number().nullable(),
        affiliate_link: Yup.string()
            .nullable()
            .matches(/([a-zA-Z0-9#]+)*\/?(\?[a-zA-Z0-9-_]+)?$/, "Affiliate link is not valid"),
    }).test(
        'name-or-firstlast',
        'Either Company Name or First/Last name is required',
        function(value) {
            const { name, first_name, last_name } = value;
            if (!name && (!first_name || !last_name)) {
                return false; // This triggers the error
            }
            return true;
        }
    );
};
