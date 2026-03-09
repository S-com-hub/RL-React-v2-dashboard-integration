import * as Yup from "yup";
import { OtherContactModel } from "../../../../shared/model/OtherContact";
import { UserProfileModel } from "../../../../shared/model/UserProfile";
import { phoneRegExp } from "../../../../utils/Validations";

export interface FormUser extends UserProfileModel { }
export const UserSchema = (userType, isEdit) => {
  if (userType === "Agent" && isEdit === false) {
    return getAgentCreateSchema();
  } else if (userType === "Agent" && isEdit === true) {
    console.log(userType, isEdit)
    return getAgentEditSchema();
  } else if (userType === "Brokerage" && isEdit === false) {
    console.log(userType, isEdit)
    return getBrokerageCreateSchema();
  } else if (userType === "Brokerage" && isEdit === true) {
    console.log(userType, isEdit)
    return getBrokerageEditSchema();
  } else if (userType === "Title Company" && isEdit === false) {
    console.log(userType, isEdit)
    return getTitleCompanyCreateSchema();
  } else if (userType === "Title Company" && isEdit === true) {
    console.log(userType, isEdit)
    return getTitleCompanyEditSchema();
  }
};

const getAgentEditSchema = () => {
  return Yup.object({
    first_name: Yup.string().required("Please provide a First name"),
    last_name: Yup.string().required("Please provide a Last name"),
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
    email: Yup.string().required("Email is required").email("Email is invalid"),
    password_hash: Yup.string().nullable(true).transform((o, c) => o === "" ? null : c)
      .min(3, "Password must be at least 3 characters ")
      .max(40, "Password must not exceed 40 characters"),
    phone: Yup.string()
      .required("Contact number is required")
      .matches(phoneRegExp, "Contact number is not valid"),
  });
};

const getAgentCreateSchema = () => {
  return Yup.object({
    first_name: Yup.string().required("Please provide a First name"),
    last_name: Yup.string().required("Please provide a Last name"),
    email: Yup.string().required("Email is required").email("Email is invalid"),
    password_hash: Yup.string()
      .required("Password is required")
      .min(3, "Password must be at least 3 characters")
      .max(40, "Password must not exceed 40 characters"),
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
    phone: Yup.string()
      .required("Mobile is required")
      .matches(phoneRegExp, "Phone number is not valid"),
  });
};
const getBrokerageEditSchema = () => {
  return Yup.object({
    name: Yup.string().required("Please provide a Brokerage name"),
    email: Yup.string().email("Email is invalid"),
    markets: Yup.string().required("Please select a Market"),
  })
}
const getBrokerageCreateSchema = () => {
  return Yup.object({
    name: Yup.string().required("Please provide a Brokerage name"),
    email: Yup.string().email("Email is invalid"),
    markets: Yup.string().required("Please select a Market"),
  })
}
const getTitleCompanyEditSchema = () => {
  return Yup.object({
    markets: Yup.string().required("Please select a Market"),
  })
}
const getTitleCompanyCreateSchema = () => {
  return Yup.object({
    markets: Yup.string().required("Please select a Market"),
    name: Yup.string().required("Please provide a Title Company name"),
  })
}



export const BrokerSchema = Yup.object({
  // first_name: Yup.string().required("Please provide a First name"),
  // last_name: Yup.string().required("Please provide a Last name"),


  // phone: Yup.string()
  //   .required("Contact number is required")
  //   .matches(phoneRegExp, "Contact number is not valid").typeError("Phone Number is required"),
});
export const BrokerUpdateSchema = Yup.object({
  // first_name: Yup.string().required("Please provide a First name"),
  // last_name: Yup.string().required("Please provide a Last name"),

  // phone: Yup.string()
  //   .required("Contact number is required")
  //   .matches(phoneRegExp, "Contact number is not valid").typeError("Phone Number is require"),
});
export const TCSchema = Yup.object({
  // first_name: Yup.string().required("Please provide a First name"),
  // last_name: Yup.string().required("Please provide a Last name"),
  // email: Yup.string().required("Email is required").email("Email is invalid").typeError("Email is required"),

  // phone: Yup.string()
  //   .required("Contact number is required")
  //   .matches(phoneRegExp, "Contact number is not valid").typeError("Phone Number is require"),
});
export const TCUpdateSchema = Yup.object({
  // first_name: Yup.string().required("Please provide a First name"),
  // last_name: Yup.string().required("Please provide a Last name"),
  // email: Yup.string().required("Email is required").email("Email is invalid").typeError("Email is required"),

  // brokerage_name: Yup.string().required("Please provide a Title Company name"),
  // phone: Yup.string()
  //   .required("Contact number is required")
  //   .matches(phoneRegExp, "Contact number is not valid").typeError("Phone Number is require"),
});

export interface FormOtherContact extends OtherContactModel {

}
export const OtherContactSchema = Yup.object({
  firstNameOtherContact: Yup.string().required("Please provide a first name"),
  lastNameOtherContact: Yup.string().required("Please provide a last name"),
  // email_intent: Yup.string().required("Please provide this field"),
  mobileOtherContact: Yup.string()
    .matches(phoneRegExp, "Phone number is not valid")
    .required("Please provide a phone number"),
  emailOtherContact: Yup.string()
    .email("Invalid email format")
    .required("Please provide an email"),
}).required();

export interface FormLinkedAccount {
  access_cc: boolean;
  customerId: any
}
export const LinkedAccountSchema = Yup.object({
  access_cc: Yup.boolean(),
})