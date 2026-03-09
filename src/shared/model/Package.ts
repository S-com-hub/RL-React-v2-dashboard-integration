import { AddOnModel } from "./AddOn";

export interface PackageModel {
  id?: number;
  code?: string;
  name?: string;
  price?: number;
  category_id?: number;
  type?: string;
  header?: string;
  subheader?: string;
  save?: number;
  market?: string;
  brokerage?: string;
  products?: AddOnModel[];
  package_has_product?: any[];
  variant?: string;
  time?:number;
  web_position?:number;
  only_on_card?:number;
  parent_package?:any;
  discount?:number;
  initialPrice?:number;
}
