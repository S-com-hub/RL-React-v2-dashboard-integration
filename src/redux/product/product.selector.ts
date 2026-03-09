import { createSelector } from "reselect";
import { RootState } from "../store";

const selectProducts = (state: RootState) => state.product;

export const selectProductList = createSelector(
  [selectProducts],
  (product) => product.productsList
);
export const selectProductVariantList = createSelector(
  [selectProducts],
  (product) => product.productVariantsList
);
