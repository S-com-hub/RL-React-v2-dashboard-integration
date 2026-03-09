import { createSelector } from "reselect";
import { RootState } from "../store";

const selectPayment = (state: RootState) => state.payment;

export const selectCardList = createSelector(
  [selectPayment],
  (payment) => payment.cardList
);
export const selectBillingAddress = createSelector(
  [selectPayment],
  (payment) => payment.paymentAddress
);

