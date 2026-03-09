import * as Yup from "yup";

export interface FormPackageChangeName {
  name: string;
  web_position:number
}

export const PackageChangeNameSchema = Yup.object({
  name: Yup.string(),
  web_position: Yup.number(),
});
