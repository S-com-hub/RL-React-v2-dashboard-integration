import { AnyAction } from "redux";
import { PaginationModel } from "../../shared/model/Pagination";
import { AffiliateModel } from "../../admin/models/AffiliateModel";
import { AffiliateReferralModel } from "../../admin/models/AffiliateReferralModel";
import { TemplateBindingModel } from "../../shared/model/TemplateBindingModel";
import { LandingPageBindingModel } from "../../shared/model/LandingPageBindingModel";
import { LandingPageModel } from "../../shared/model/LandingPageModel";
import { LandingPageAssetModel } from "../../shared/model/LandingPageAssetModel";
import {  
  GET_AFFILIATE_LIST,
  GET_AFFILIATE_REFERRAL_LIST,
  GET_AFFILIATE_LINKS,
  GET_AFFILIATE_BY_ID,
  GET_AFFILIATE_CONFIG,
  ADD_AFFILIATE,
  UPDATE_AFFILIATE,
  DELETE_AFFILIATE,
  RESET_AFFILIATE_STATE,
  UPDATE_SUCCESS,
  UPDATE_FAIL,
  AFFILIATE_ADD_SUCCESS,
  REQUEST_SUCCESS,
  REQUEST_FAIL,
  GET_TEMPLATE_BINDINGS,
  GET_COMPONENT_BINDINGS,
  GET_LANDING_PAGE,
  DELETE_LANDING_PAGE,
  GET_LANDING_PAGE_BINDINGS,
  GET_LANDING_PAGES,
  GET_LANDING_PAGE_IMAGE_ASSETS,
  GET_LANDING_PAGE_VIDEO_ASSETS
} from './affiliate.types';
import Affiliate from "../../admin/pages/ManageAffiliates/AffiliateForm";
import { AffiliateConfig, defaultAffiliateConfig } from "../../constants/affiliate.constant";
import { af } from "date-fns/locale";
import { Component } from "react-image-crop";
import { compact } from "lodash";

export interface AffiliateState {
  affiliateList: AffiliateModel[];
  affiliateReferralList: AffiliateReferralModel[];
  affiliatePagination: PaginationModel;
  affiliate: AffiliateModel;
  successStatus: boolean;
  webLocation: string;
  templateBindings: TemplateBindingModel;
  landingPageBinding: LandingPageBindingModel;
  landingPages: LandingPageModel[];
  landingPage: LandingPageModel;
  landingPageImageAssets: LandingPageAssetModel[];
  landingPageVideoAssets: LandingPageAssetModel[];
  affiliateConfig: AffiliateConfig;
}

const INITIAL_STATE = {
  affiliateList: [],
  affiliateReferralList: [],
  affiliatePagination: {},
  affiliate: null,
  successStatus: false,
  webLocation: null,
  templateBindings: null,
  componentBindings: null,
  landingPageBinding: null,
  landingPages: [],
  landingPage: null,
  landingPageImageAssets: [],
  landingPageVideoAssets: [],
  affiliateConfig: defaultAffiliateConfig,
};
export const affiliateReducer = (
  state: AffiliateState = INITIAL_STATE,
  action: AnyAction
): AffiliateState => {
  const { type, payload } = action;
  switch (type) {
    case GET_AFFILIATE_LIST: {
      return {
        ...state, affiliateList: payload.affiliateList,
        affiliatePagination: payload.paginationData
      };
    }
    case GET_AFFILIATE_REFERRAL_LIST: {
      return {
        ...state, affiliateReferralList: payload.affiliateReferralList,
        affiliatePagination: payload.paginationData
      };
    }
    case UPDATE_SUCCESS: {
      return {
        ...state,
        affiliate: payload.affiliate,
      };
    }

    case GET_AFFILIATE_CONFIG: {
      return { ...state, affiliateConfig: { ...defaultAffiliateConfig, ...payload.affiliateConfig } };  
    }

    case GET_AFFILIATE_BY_ID: {
      return { ...state, affiliate: payload.affiliate };
    }

    case GET_TEMPLATE_BINDINGS: {
      return { ...state, templateBindings: payload.templateBindings };
    }

    case GET_LANDING_PAGE_BINDINGS: {
      return { ...state, landingPageBinding: payload.landingPageBinding };
    }

    case GET_LANDING_PAGE: {
      return { ...state, landingPage: payload.landingPage };
    }

    case GET_LANDING_PAGES: {
      return { ...state, landingPages: payload.landingPages };
    }

    case GET_LANDING_PAGE_IMAGE_ASSETS: {
      return { ...state, landingPageImageAssets: payload.landingPageAssets };
    }

    case GET_LANDING_PAGE_VIDEO_ASSETS: {
      return { ...state, landingPageVideoAssets: payload.landingPageAssets };
    }

    case REQUEST_SUCCESS: {
      return {
        ...state,
        successStatus: true,
      };
    }
    case REQUEST_FAIL: {
      return {
        ...state,
        successStatus: false,
      };
    }

    case RESET_AFFILIATE_STATE: {
      return INITIAL_STATE;
    }

    default:
      return state;
  }
};

export default affiliateReducer;
