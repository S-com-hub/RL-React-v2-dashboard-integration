import { BrokerageModel } from "../../../../shared/model/Brokerage";
import * as Yup from "yup";

export interface FormBrokerage extends BrokerageModel {}

export const BrokerageSchema = Yup.object({
  name: Yup.string().required("Brokerage Name is required"),
  market_id: Yup.number().required("Market is required"),
});
