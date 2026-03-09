import { createSelector } from "reselect";
import { RootState } from "../store";

const selectDiscounts = (state: RootState) => state.discount;

export const selectDiscountList = createSelector(
  [selectDiscounts],
  (discount) => discount.discountsList
);
