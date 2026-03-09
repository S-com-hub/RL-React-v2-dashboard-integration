import { createSelector } from "reselect";
import { RootState } from "../store";

const selectUsers = (state: RootState) => state.user;

export const selectBrokerageList = createSelector(
  [selectUsers],
  (user) => user.brokerageList
);
export const selectAgentsList = createSelector(
  [selectUsers],
  (user) => user.userList
);
export const selectTitleCompanyList = createSelector(
  [selectUsers],
  (user) => user.titleCompanyList
);
export const selectUser = createSelector([selectUsers], (users) => users.user);

export const selectUserAddress = createSelector(
  [selectUsers],
  (users) => users.userAddress
);
export const selectLinkAccounts = createSelector(
  [selectUsers],
  (users) => users.linkedAccountList
);
export const selectOtherContacts = createSelector(
  [selectUsers],
  (users) => users.otherContactList
);
export const selectLinkSubAccounts = createSelector(
  [selectUsers],
  (users) => users.linkedSubAccountList
);
export const selectBroker = createSelector(
  [selectUsers],
  (users) => users.broker
);
export const selectTitleCompany = createSelector(
  [selectUsers],
  (users) => users.titleCompany
);
