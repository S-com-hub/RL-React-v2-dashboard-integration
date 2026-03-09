import * as Yup from "yup";

import { PackageModel } from "../../../shared/model/Package";

export interface FormPackage extends PackageModel {}

export const PackageSchema = Yup.object({});

export interface FormCalcTotal {
  market: string;
  variant: string;
}

export const CalcTotalSchema = Yup.object({
  market: Yup.string().required("Market is required"),
  variant: Yup.string().required("Variant is required"),
});
