import * as Yup from "yup";
import { AddOnModel } from "../../../shared/model/AddOn";
import { rgxVimeoURL } from "../../../utils/Validations";

export interface FormService extends AddOnModel {}
export interface FormServiceVideoUpload {
  video_link: string;
  video_name: string;
  thumbnail_url?: string;
  duration?: number;
}
export const ServiceSchema = Yup.object({
  name: Yup.string().required("Service is required"),
  nice_name: Yup.string(),
  description: Yup.string().required("Service description is required"),
  product_type: Yup.number().required("Service product_type is required"),
  // unit: Yup.string().required("Unit is required"),
  view_type: Yup.string().required("View Type is required"),
  // square_foot_range: Yup.string().when("unit", {
  //   is: "sqftRange",
  //   then: Yup.string().required("square_foot_range is required"),

  //   otherwise: Yup.string().notRequired(),
  // }),
  // price: Yup.number().required("Price is required"),
  // time: Yup.number().required("Time is required"),
  // market: Yup.number().required("Choose a market"),
  // photographer_description: Yup.string().required(
  //   "product photographer_description is required"
  // ),
});
export const ServiceUpdateSchema = Yup.object({
  name: Yup.string().required("product name is required"),
  code: Yup.string().required("product code is required"),
  description: Yup.string().required("product description is required"),
  product_type: Yup.number().required("product product_type is required"),
});
export const ServiceVideoUploadSchema = Yup.object({
  video_link: Yup.string()
    .matches(rgxVimeoURL, "Vimeo link is not valid")
    .required("Please enter vimeo video URL"),
  video_name: Yup.string().required("Video title is required"),
  thumbnail_url: Yup.string().required("Thumbnail is required"),
  duration: Yup.number().required("Duration is required"),
});
