import * as Yup from "yup";
import { UserProfileModel } from "../../../shared/model/UserProfile";
import { phoneRegExp } from "../../../utils/Validations";
import { ChangePasswordModel } from "../../model/ChangePassword";
import { ChangeUserNameModel } from "../../model/ChangeUserName";

export interface FormUpdateProfile extends UserProfileModel { }

export const UpdateProfileSchema = Yup.object({
  first_name: Yup.string()
    .required("First name is required")
    // .required("First name is required")
    .min(1, "First name must be at least 6 characters")
    .max(20, "First name must not exceed 20 characters"),
  last_name: Yup.string()
    .required("Last name is required")
    .min(1, "Last name must be at least 6 characters")
    .max(20, "Last name must not exceed 20 characters"),
  phone: Yup.string().required("Mobile is required"),
  email: Yup.string().email("Email is invalid").required("Email is required"),
  address: Yup.string(),
  state: Yup.string(),
  city: Yup.string(),
  zip_code: Yup.string(),
  mls_login: Yup.string(),
  mls_password: Yup.string(),
  website_url: Yup.string(),
  license_number: Yup.string(),
  test: Yup.array().of(
    Yup.object().shape({
      market: Yup.string()
        .required("Market is required")
        .typeError("Market is required")
      ,
      brokerage: Yup.object()
        .shape({
          label: Yup.string().required("Brokerage is required"),
          value: Yup.string().required("Brokerage is required"),
        })
        .typeError("Brokerage is required"),
    })
  ),
});
export interface FormUpdateProfilePassword extends ChangePasswordModel { }

export const UpdateProfilePasswordSchema = Yup.object({
  old_password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .max(40, "Password must not exceed 40 characters")
    .required("Old Password is required"),
  new_password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .max(40, "Password must not exceed 40 characters")
    .required("New Password is required"),
  confirmNewPassword: Yup.string()
    .required("Confirm Password is required")
    .oneOf([Yup.ref("new_password"), null], "Confirm Password does not match"),
});
export interface FormUpdateUsername extends ChangeUserNameModel { }

export const UpdateUsernameSchema = Yup.object({
  email: Yup.string().required("Email is required").email("Email is invalid"),
});
