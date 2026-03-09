import { createSelector } from "reselect";
import { RootState } from "../store";

const selectDistanceCharge = (state: RootState) => state.distanceCharge;

export const selectDistanceChargeList = createSelector(
  [selectDistanceCharge],
  (distanceCharge) => distanceCharge.distanceChargesList
);
