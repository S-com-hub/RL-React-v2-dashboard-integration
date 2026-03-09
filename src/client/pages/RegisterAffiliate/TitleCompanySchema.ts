import * as Yup from "yup";
import { TitleCompanyModel } from "./TitleCompanyModel";

export interface FormTitleCompany extends TitleCompanyModel { }

export const TitleCompanySchema = Yup.object({
  name: Yup.string().required("Title Company Name is required").typeError("Title Company Name is required"),
});
