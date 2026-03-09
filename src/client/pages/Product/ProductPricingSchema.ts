import * as Yup from "yup";
import { numericReExp, zipCodeExp } from "../../../utils/Validations";
import { PlanRequestModel } from "../../model/PlanRequestModel";


export interface FormPricing extends PlanRequestModel { }

export const PricingSchema = Yup.object({
  zip_code: Yup.string()
    .required("Zip code is required")
    .matches(zipCodeExp, "Zip code is not valid")
    .max(5, "Must be exactly 5 digits")

    .typeError("Zip code is required"),

  square_foot: Yup.string()
    .required("Square Foot is required")
    .matches(numericReExp, "Square Foot is not valid")
    .max(6, "Must be exactly 5 digits")

    .typeError("Square Foot is required"),
}).required();
