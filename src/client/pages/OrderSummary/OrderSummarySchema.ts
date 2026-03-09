import * as Yup from "yup";
import { OrderSummaryModel } from "../../model/OrderSummary";



export interface FormOrderSummary extends OrderSummaryModel {}

export const OrderSummarySchema = Yup.object({
  
});
