import * as Yup from "yup";
import { zipCodeExp } from "../../../utils/Validations";
import { InventoryPickupModel } from "../../model/InventoryPickup";

export interface FormPickUp extends InventoryPickupModel { }

export const PickUpSchema = Yup.object({
  
  date: Yup.string()
    .required("Please select a date")
    .typeError("Please provide a valid date"),
  property_address: Yup.string()
    .required("Please provide a valid address")
    .typeError("Please provide a valid address"),
  city: Yup.string()
    .required("Please provide a valid city")
    .typeError("Please provide a valid city"),
  state: Yup.string()
    .required("Please provide a valid state")
    .typeError("Please provide a valid state"),
  other: Yup.string(),
  // instructions:Yup.string(),
  sign_qty: Yup.number(),
  lockbox_qty: Yup.number(),
  rider_qty: Yup.number(),
  //   unit: Yup.number()
  //     .typeError("you must specify a number")
  //     .positive("unit should be positive")
  //     .required(" unit is required "),
  // unit: Yup.string().typeError("Please provide a valid unit"),
  zip_code: Yup.string()
    .matches(zipCodeExp, "Zip Code is not valid")
    .typeError("Please provide a valid zip code")
    .required(" zip code is required "),
  // direction_description: Yup.string()
  // .required(" direction_description is required "),
  access_access_time_choice_1: Yup.string().required(
    "Pick Up time is required"
  ),
  access_access_time_choice_2: Yup.string().required(
    "Pick Up time is required"
  ),
});
