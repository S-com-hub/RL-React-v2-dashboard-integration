import { AddOnModel } from "../../shared/model/AddOn";
import { MetaModel } from "./Meta";


export interface CartItemModel {
  id?: number;
  quantity?: number;
  name?: string;
  price?: number;
  type?: String;
  incremental?: boolean;
  initialPrice?: number;
  discount?: number;
  code?: string
  time?: number;
  distance_charge?: boolean
  meta?: MetaModel
  sub_products?: AddOnModel[]
  parent_product_id?:number;
  product_variant_id?:number;
  // only_on_card?: any
}

export interface UnselectPostModel {
  id: number;
  quantity: number;
  name: string;
  price: number;
  type?: String;
  initialPrice?: number;
  code?: string
  // only_on_card?: any
}
