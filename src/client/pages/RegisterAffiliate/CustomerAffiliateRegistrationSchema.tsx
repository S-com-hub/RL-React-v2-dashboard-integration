import * as Yup from "yup";
import { AffiliateModel } from "../../../admin/models/AffiliateModel";
import { AffiliateConfig } from "../../../constants/affiliate.constant";
import { numsOnly } from "../../../utils/TextFormat";

export interface CustomerAffiliateRegistrationForm extends AffiliateModel { }

export const CustomerAffiliateRegistrationSchema = () => {
  return Yup.object({
    market_id: Yup.number().required("Please select a market"),
  });
}