import * as Yup from "yup";
import { AdminModel } from "../../models/Admin";
import { phoneRegExp } from "../../../utils/Validations";
export interface FormAdmin extends AdminModel { }

export const AdminSchema = Yup.object({
  firstName: Yup.string()
    .required("First name is required")
    .min(1, "First name must be at least 1 characters"),
  lastName: Yup.string()
    .required("Last name is required")
    .min(1, "Username must be at least 6 characters"),
  password_hash: Yup.string()
    .required("Password is required")
    .min(6, "Password must be at least 6 characters")
    .max(40, "Password must not exceed 40 characters"),
    personal_phone: Yup.string().required("Contact Number is required").matches(phoneRegExp, "Contact Number is not valid"),
  email: Yup.string().required("Email is required").email("Email is invalid"),
});
export const AdminSchemaUpdate = Yup.object({
  firstName: Yup.string()
    .required("First name is required")
    .min(1, "First name must be at least 1 characters"),
  lastName: Yup.string()
    .required("Last name is required")
    .min(1, "Username must be at least 6 characters"),
  password_hash: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .max(40, "Password must not exceed 40 characters"),
    personal_phone: Yup.string().required("Contact Number is required").matches(phoneRegExp, "Contact Number is not valid"),
  email: Yup.string().required("Email is required").email("Email is invalid"),
});
