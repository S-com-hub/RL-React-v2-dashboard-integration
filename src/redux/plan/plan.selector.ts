import { createSelector } from "reselect";
import { RootState } from "../store";

const selectPlans = (state: RootState) => state.plan;

// only share plans list
export const selectPlansList = createSelector(
  [selectPlans],
  (plan) => plan.plans
);

export const selectSqftList = createSelector(
  [selectPlans],
  (plan) => plan.sqftList
);

export const selectedPlan = createSelector(
  [selectPlans],
  (plan) => plan.selectedPlan
);

export const selectedProduct = createSelector(
  [selectPlans],
  (plan) => plan.selectedService
);

export const selectedAddonList = createSelector(
  [selectPlans],
  (plan) => plan.addonsList
);
