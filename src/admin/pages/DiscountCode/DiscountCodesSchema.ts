import * as Yup from "yup";
import { currencyExp } from "../../../utils/Validations";
import { DiscountCodeModel } from "../../models/DiscountCode";

export interface FormDiscountCodes extends DiscountCodeModel {}

export const DiscountCodesSchema = Yup.object({
  code: Yup.string().required("Please enter a code").matches(/^[aA-zZ\s\d]+$/,"Special Characters are not allowed").max(8, "discount code must not exceed 8 characters"),
  amount: Yup.number().default(0).required("Please provide an amount"),
  invoice_discount_amount: Yup.number().when("has_invoice_discount", {
    is: true,
    then: Yup.number().min(1, "Invoice discount amount must be at least 1").required("Please provide an invoice discount amount")
      .test('maxAmount', 'Invoice discount amount must be less than or equal to discount amount', function(value) {
        const { amount } = this.parent;
        return value <= amount;
    }),
    otherwise: Yup.number().notRequired(),
  }),
  // market: Yup.string().required("Please enter a market"),
  // agent: Yup.string(),
  // brokerage: Yup.string().required("Please Select an Option"),
  // titleCompany: Yup.string(),
  // discountCode: Yup.string()

  //   .max(8, "discount code must not exceed 8 characters")
  //   .required("Please provide a discountCode"),
  // usage: Yup.string().required("Please provide a usage"),
  // expireDate: Yup.string(),

  // expire_ts: Yup.date().required("Please provide a date to expire").typeError("Please provide a valid date"),
  // onBehalf: Yup.string().required(
  //   "Please provide on behalf who you want to add discount code"
  // ),
  //TODO:removed onBehalf since samodi akka asked for it
  // amount: Yup.number().min(0),
  // amount: Yup.string().matches(currencyExp, "amount not valid"),
});
