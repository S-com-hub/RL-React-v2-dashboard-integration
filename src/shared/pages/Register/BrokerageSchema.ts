import * as Yup from "yup";
import { BrokerageModel } from "../../model/Brokerage";


export interface FormBrokerage extends BrokerageModel { }

export const BrokerageSchema = Yup.object({
  name: Yup.string().required("Brokerage Name is required").typeError("Brokerage Name is required"),
 
});
