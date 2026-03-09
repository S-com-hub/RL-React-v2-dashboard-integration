import { createSelector } from "reselect";
import { RootState } from "../store";
import { template } from "lodash";

const selectedAffiliate = (state: RootState) => state.affiliate;

export const selectAffiliatesList = createSelector(
    [selectedAffiliate],
    (affiliates) => affiliates.affiliateList
);

export const selectAffiliateById = createSelector(
  [selectedAffiliate],
  (affiliates) => affiliates.affiliate
);

export const selectLandingPage = createSelector(
  [selectedAffiliate],
  (affiliates) => affiliates.landingPage
);

export const selectTemplateBindings = createSelector(
  [selectedAffiliate],
  (affiliates) => affiliates.templateBindings
);

export const selectComponentBindings = createSelector(
  [selectedAffiliate],
  (affiliates) => affiliates.componentBindings
);

export const selectLandingPageBinding = createSelector(
  [selectedAffiliate],
  (affiliates) => affiliates.landingPageBinding
);

export const selectLandingPages = createSelector(
  [selectedAffiliate],
  (affiliates) => affiliates.landingPages
);

export const selectLandingPageAssets = createSelector(
  [selectedAffiliate],
  (affiliates) => affiliates.landingPageAssets
);

export const getAffiliateConfig = createSelector(
  [selectedAffiliate],
  (affiliates) => affiliates.affiliateConfig
);