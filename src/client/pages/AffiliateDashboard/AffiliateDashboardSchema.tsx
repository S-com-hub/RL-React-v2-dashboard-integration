import * as Yup from "yup";
import { AffiliateModel } from "../../../admin/models/AffiliateModel";
import { AffiliateConfig } from "../../../constants/affiliate.constant";
import { numsOnly } from "../../../utils/TextFormat";

export interface AffiliateDashboardForm extends AffiliateModel { }

export const AffiliateDashboardSchema = () => {
  return Yup.object({
    name: Yup.string().required("Please provide an Affiliate name"),
    email: Yup.string().nullable().email("Email is invalid"),
    phone: Yup.string()
      .nullable()
      .transform((value) => value ? numsOnly(value) : null)
      .matches(/^[0-9]*$/, "Phone number is not valid")
      .min(10, "Phone number must be at least 10 digits")
      .max(10, "Phone number must not exceed 10 digits"),
  });
}