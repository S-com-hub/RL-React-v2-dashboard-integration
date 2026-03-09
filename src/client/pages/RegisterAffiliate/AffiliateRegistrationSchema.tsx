import * as Yup from "yup";
import { AffiliateModel } from "../../../admin/models/AffiliateModel";
import { AffiliateConfig } from "../../../constants/affiliate.constant";
import { numsOnly } from "../../../utils/TextFormat";
import { phoneRegExp } from "../../../utils/Validations";
import { AffiliateType } from "@listerassister/rl-design-library";

export interface FormAffiliateRegistration extends AffiliateModel { }

export const AffiliateRegistrationSchema = () => Yup.object({
    affiliate_type: Yup.string(),
    first_name: Yup.string().when("affiliate_type", {
      is: (type) => type == AffiliateType.other || type == AffiliateType.title_company_rep,
      then: Yup.string().required("First name is required"),
      otherwise: Yup.string().nullable()
    }),
    last_name: Yup.string().when("affiliate_type", {
      is: (type) => type == AffiliateType.other || type == AffiliateType.title_company_rep,
      then: Yup.string().required("Last name is required"),
      otherwise: Yup.string().nullable()
    }),
    brokerage_id: Yup.number().when("affiliate_type", {
      is: (type) => type == AffiliateType.broker,
      then: Yup.number().required("Brokerage is required"),
      otherwise: Yup.number().nullable()
    }),
    title_company_id: Yup.number().when("affiliate_type", {
      is: (type) => type == AffiliateType.title_company_rep || type == AffiliateType.title_company,
      then: Yup.number().required("Title Company is required"),
      otherwise: Yup.number().nullable()
    }),
    email: Yup.string()
        .required("Email is required")
        .email("Email is invalid"),
    password: Yup.string()
        .required("Password is required")
        .min(6, "Password must be at least 6 characters")
        .max(40, "Password must not exceed 40 characters"),
    confirmPassword: Yup.string()
        .required("Confirm Password is required")
        .oneOf([Yup.ref("password"), null], "Confirm Password does not match"),
    phone: Yup.string()
        .required("Mobile is required")
        .matches(phoneRegExp, "Phone number is not valid"),
    acceptTerms: Yup.bool()
        .required("Accept Terms is required")
        .oneOf([true], "Check Accept Terms to Proceed"),
    market_id: Yup.number()
        .required("Market is required")
        .typeError("Market is required"),
});