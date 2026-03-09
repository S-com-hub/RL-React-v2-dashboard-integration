import * as Yup from "yup";
import { AddOnModel } from "../../../shared/model/AddOn";

export interface FormServiceVariant extends AddOnModel { }
export const ServiceVariantSchema = Yup.object({
  name: Yup.mixed().required("Service is required"),
  market: Yup.number().when(
      "$index",
      {
          is: (value: number) => value === 0,
          then: Yup.number().required("Choose a market"),
          otherwise: Yup.number().notRequired(),
      }
  ),

  // Price Fields
  price_unit: Yup.string().when(
    "$index",
    {
      is: (value: number) => value === 0,
      then: Yup.string().required("Price unit is required"),
      otherwise: Yup.string().notRequired(),
    }
  ),
  price: Yup.number().when(
    "$index",
    {
      is: (value: number) => value === 0,
      then: Yup.number().required("Price is required"),
      otherwise: Yup.number().notRequired(),
    }
  ),
  square_foot_range: Yup.string().when("price_unit", {
    is: "sqftRange",
    then: Yup.string().required("Price Sqft. range is required"),
    otherwise: Yup.string().notRequired(),
  }),

  // Time Fields
  time_unit: Yup.string().when('$index', 
    {
      is: (value:number) => value === 1,
      then: Yup.string().required("Time unit is required"),
      otherwise: Yup.string().notRequired(),
    }),
  time: Yup.number().when(
    "$index",
    {
      is: (value: number) => value === 1,
      then: Yup.number().required("Time is required"),
      otherwise: Yup.number().notRequired(),
    }
  ),
  square_foot_range_time: Yup.string().when("time_unit", {
    is: "sqftRange",
    then: Yup.string().required("Time Sqft. range is required"),
    otherwise: Yup.string().notRequired(),
  }),
});
