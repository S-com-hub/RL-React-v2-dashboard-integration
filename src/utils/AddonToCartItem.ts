import { CartItemModel } from "../client/model/CartItem";
import { AddOnModel } from "../shared/model/AddOn";

export function convertAddOnToCartItem(addon: AddOnModel): CartItemModel {
    return {
      id: addon.id || 0,
      quantity: 1,
      name: addon.name || "",
      price: addon.price || 0,
      type: addon.type || "",
      initialPrice: addon.initialPrice || 0,
      discount: addon.discount || 0,
      code: addon.code || "",
      time: addon.time || 0,
      distance_charge: addon.distance_charge || false,
    };
  }