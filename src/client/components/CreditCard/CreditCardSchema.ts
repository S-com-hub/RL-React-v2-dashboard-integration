import * as Yup from "yup";
import { CreditCardModel } from "../../model/CreditCard";
import {
  rgxCvv,
  rgxMonth,
  rgxTwoDigits,
  zipCodeExp,
} from "../../../utils/Validations";

export interface FormCreditCard extends CreditCardModel {}

export const CreditCardSchema = Yup.object({
  new_card: Yup.bool(),
  billing_details: Yup.object().when("new_card", {
    is: true,
    then: Yup.object().shape({
      address: Yup.string().required("Address is required"),
      city: Yup.string().required("City is required"),
      state: Yup.string().required("State is required"),
      zip_code: Yup.string()
        .required("Zip code is required")
        .matches(zipCodeExp, "Zip Code is not valid")
        .typeError("Zip code is a number"),
      full_name: Yup.string().required("Card Holder Name is required"),
    }),
    otherwise: Yup.object().shape({
      address: Yup.string().notRequired(),
      city: Yup.string().notRequired(),
      state: Yup.string().notRequired(),
      zip_code: Yup.string().notRequired(),
      full_name: Yup.string().notRequired(),
    }),
  }),

  card_details: Yup.object().when("new_card", {
    is: true,
    then: Yup.object().shape({
      card_number: Yup.string()
        .required("Card Number is required")
        .min(13, "Card Number must be at least 13 characters")
        .max(16, "Card Number must not exceed 16 characters")
        .typeError("Card Number is required"),
      // cvv: Yup.string()
      //   .required("CVV is required")
      //   .matches(rgxCvv, "CVV is not valid")
      //   .typeError("CVV is required")
      //   .min(3, "CVV must be at least 3 numbers"),
      month: Yup.string()
        .required("Month is required")
        .matches(rgxMonth, "Month is not valid")
        .typeError("Month is required"),
      year: Yup.string()
        .required("Year is required")
        .matches(rgxTwoDigits, "Year is not valid")
        .typeError("Year is required"),
    }),
    otherwise: Yup.object().shape({
      card_number: Yup.string().notRequired(),
      cvv: Yup.string().notRequired(),
      month: Yup.string().notRequired(),
      year: Yup.string().notRequired(),
    }),
  }),
});
