import { createSelector } from "reselect";
import { RootState } from "../store";

const selectOrder = (state: RootState) => state.order;

export const selectOrdersList = createSelector(
  [selectOrder],
  (order) => order.orderList
);
export const selectPlanRequestData = createSelector(
  [selectOrder],
  (order) => order.planRequestData
);

export const getAffiliateConfig = createSelector(
  [selectOrder],
  (order) => order.affiliateConfig
);

