import * as Yup from "yup";
import { phoneRegExp } from "../../../utils/Validations";
import { UserProfileModel } from "../../model/UserProfile";

export interface FormRegister extends UserProfileModel {}

export const SignupSchema = (isAffiliate) => Yup.object({
  first_name: Yup.string().required("First name is required"),
  last_name: Yup.string().required("Last name is required"),
  username: Yup.string()
    .required("Email is required")
    .email("Email is invalid"),
  password_hash: Yup.string()
    .required("Password is required")
    .min(6, "Password must be at least 6 characters")
    .max(40, "Password must not exceed 40 characters"),
  confirmPassword: Yup.string()
    .required("Confirm Password is required")
    .oneOf([Yup.ref("password_hash"), null], "Confirm Password does not match"),
  phone: Yup.string()
    .required("Mobile is required")
    .matches(phoneRegExp, "Phone number is not valid"),
  referral_from: isAffiliate 
    ? Yup.string().notRequired() 
    : Yup.string().required("Referred by selection is required"),
  referral_source_name: Yup.string().when('referral_from', {
    is:(value:string) => value === 'titleRep' || value === 'otherAgent',
    then: Yup.string().required('Referral Source Name is required'), 
    otherwise: Yup.string().notRequired()
  }),

  acceptTerms: Yup.bool()
    .required("Accept Terms is required")
    .oneOf([true], "Check Accept Terms to Proceed"),

  test: Yup.array().of(
    Yup.object().shape({
      market: Yup.string()
        .required("Market is required")
        .typeError("Market is required"),
      brokerage: Yup.object()
        .shape({
          label: Yup.string().required("Brokerage is required"),
          value: Yup.string().required("Brokerage is required"),
        })
        .typeError("Brokerage is required"),
    })
  ),

  marketBrokerageData: Yup.array().of(
    Yup.object().shape({
      brokerage_name: Yup.object()
        .shape({
          label: Yup.string().required("Required"),
          value: Yup.string().required("Required"),
        })
        .required("Brokerage is required"),
      market: Yup.number()
        .required("Market is required")
        .typeError("Market is required"),
    })
  ),
});
