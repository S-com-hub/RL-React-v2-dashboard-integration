//current user and auth
import { createSelector } from "reselect";
import { RootState } from "../store";

const selectAuth = (state: RootState) => state.auth;

export const selectAuthState = createSelector([selectAuth], (auth) => auth);
export const selectCurrentUser = createSelector(
  [selectAuth],
  (auth) => auth.customer
);
export const selectAdmin = createSelector(
  [selectAuth],
  (auth) => auth.admin
);
export const selectAffiliate = createSelector(
  [selectAuth],
  (auth) => auth.affiliate
);  

export const selectCurrentUserName = createSelector(
  [selectAuth],
  (auth) => auth.customer.first_name + " " + auth.customer.last_name
);
export const selectCurrentUserAddress = createSelector(
  [selectAuth],
  (auth) => auth.customer.address
);
export const selectCurrentUserRole = createSelector(
  [selectAuth],
  (auth) => auth.role
);
export const selectEmailValid = createSelector(
  [selectAuth],
  (auth) => auth.emailValid
);
export const selectCurrentUserBrokerage = createSelector(
  [selectAuth],
  (auth) => auth.brokerage
);