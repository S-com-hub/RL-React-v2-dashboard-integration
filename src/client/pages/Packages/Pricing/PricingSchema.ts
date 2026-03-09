import * as Yup from "yup";
import {
  alphaNumeric,
  numericReExp,
  zipCodeExp,
} from "../../../../utils/Validations";
import { PlanRequestModel } from "../../../model/PlanRequestModel";
import {values} from "lodash";

export interface FormPricing extends PlanRequestModel {}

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

  // square_foot: Yup.string().matches(/^(\d{1,3}(,\d{3}){0,1})$/, 'Invalid number format') // Matches the thousand separator format
  // .test(
  //   'maxDigits',
  //   'Number must have a maximum of 5 digits',
  //   (value) => value.replace(/,/g, '').length <= 6
  // ),

  // square_foot: Yup.number()
  //   .typeError("Square Feet Should be Positive")
  //   .min(1)
  //   .positive("Square Feet Should be Positive")
  //   .required("squrefoot is required"),
  // // discount_code: Yup.string().min(5, "invalid"),
  access_prop_type: Yup.string().required("Please Choose a property type"),
  unit: Yup.string().nullable(true).when("access_prop_type", {
    is: "condo",
    then: Yup.string().required("Unit # is required").nullable(true),
  }),
  discount_code: Yup.string()
    .notRequired()
    .nullable(true)
    // .min(8, " Discount code should be at least 8 chars long")
    // .max(8, "Discount code")
    .matches(
      alphaNumeric,
      "You cannot have special characters for discount code"
    ),
  property_address: Yup.string().when('access_prop_type', {
    is: (value) => value !== 'land',
    then: Yup.string().required('Address is required'),
    otherwise: Yup.string()
  }),
  state: Yup.string()
    .required("State is required")
    .typeError("State is required"),
  city: Yup.string().required("City is required").typeError("City is required"),
  parcel_number: Yup.string().when('access_prop_type', {
    is: (value) => value !== 'land',
    then: Yup.string(),
    otherwise: Yup.string().required('Parcel number is required')
  })
});


export const PricingSchemaWP = Yup.object({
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

});
