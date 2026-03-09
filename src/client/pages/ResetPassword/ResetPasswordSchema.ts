import * as Yup from "yup";

export interface FormResetPassword {
  email: string;
}

export const ResetPasswordSchema = Yup.object({
  email: Yup.string().required("Email or Username is required"),
}).required();

export interface FormSetNewPassword {
  password: string;
  confirmPassword: string;
}

export const NewPasswordSchema = Yup.object({
  password: Yup.string()
    .required("Password is required")
    .min(6, "Password must be at least 6 characters")
    .max(40, "Password must not exceed 40 characters"),
  confirmPassword: Yup.string()
    .required("Confirm Password is required")
    .oneOf([Yup.ref("password"), null], "Confirm Password does not match"),
}).required();
