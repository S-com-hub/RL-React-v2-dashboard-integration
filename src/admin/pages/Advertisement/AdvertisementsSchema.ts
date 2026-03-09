import * as Yup from "yup";
import { AdvertisementModel } from "../../../shared/model/Advertisement";

export interface FormAdvertisement extends AdvertisementModel {}

export const AdvertisementSchema = Yup.object({
  title: Yup.string().required("Title is required"),
  badge: Yup.string().required("Badge is required"),
  description: Yup.string().required("Description is required"),
  price: Yup.number()
    .typeError("Price is required")
    .positive("Price Should be Positive")
    .required("Price is required "),
  // discounted_price: Yup.number()
  //   .nullable()
  //   .positive("Discounted Price Should be Positive")
  //   .lessThan(Yup.ref("price"), "Discounted Price cannot be more than Price ")
  //   .typeError("Discount price must be number"),
  start_date: Yup.date().nullable().required("Start date is required"),
  end_date: Yup.date()
    .nullable()
    .min(Yup.ref("start_date"), "End Date should be later than Start Date")
    .required("End date is required"),
});
