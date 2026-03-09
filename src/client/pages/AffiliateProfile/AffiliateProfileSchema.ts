import * as Yup from "yup";
import { OtherContactModel } from "../../../shared/model/OtherContact";
import { UserProfileModel } from "../../../shared/model/UserProfile";
import { phoneRegExp } from "../../../utils/Validations";
import { AffiliateType } from "@listerassister/rl-design-library";
import { AffiliateModel } from "../../../admin/models/AffiliateModel";

export interface FormAffiliateProfile extends AffiliateModel { }

export const AffiliateProfileSchema = (affiliateType) => {
  switch(affiliateType) {
    case AffiliateType.broker:
      return getBrokerageEditSchema();
    case AffiliateType.title_company:
    case AffiliateType.title_company_rep:
      return getTitleCompanyEditSchema();
    case AffiliateType.other:
      return getOtherEditSchema();
    default:
      return Yup.object();
  }
};

const getOtherEditSchema = () => {
  return Yup.object({
    first_name: Yup.string().required("First name is required"),
    last_name: Yup.string().required("Last name is required"),
  });
};

const getBrokerageEditSchema = () => {
  return Yup.object({
    name: Yup.string().required("Please provide a Brokerage name"),
    email: Yup.string().email("Email is invalid"),
    market_id: Yup.string().required("Please select a Market"),
  })
}
const getTitleCompanyEditSchema = () => {
  return Yup.object({
    market_id: Yup.string().required("Please select a Market"),
  })
}

