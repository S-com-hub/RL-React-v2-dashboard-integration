import * as Yup from "yup";
import { AdminModel } from "../../models/Admin";
export interface FormAdmin extends AdminModel {}

export const AdminUpdateProfileSchema = Yup.object().shape(
  {
    firstName: Yup.string()
      .required("First name is required")
      .min(1, "First name must be at least 1 characters"),
    lastName: Yup.string()
      .required("Last name is required")
      .min(1, "Username must be at least 6 characters"),
    password_hash: Yup.string().when("password_hash_confirm", {
      is: (a) => a,
      then: Yup.string()
        .required("Password is required")
        .min(6, "Password must be at least 6 characters")
        .max(40, "Password must not exceed 40 characters"),
    }),
    password_hash_confirm: Yup.string().when("password_hash", {
      is: (a) => a,
      then: Yup.string()
        .oneOf([Yup.ref("password_hash"), null], "Passwords must match")
        .required("Confirm Password is required"),
    }),
    personal_phone: Yup.string().required("Contact Number is required"),
    email: Yup.string().required("Email is required").email("Email is invalid"),
  },
  [["password_hash", "password_hash_confirm"]]
);
