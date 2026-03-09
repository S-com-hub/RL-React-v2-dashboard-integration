import { AppThunk } from "../store";
import {
  ADD_AFFILIATE,
  DELETE_AFFILIATE,
  DELETE_AFFILIATE_REFERRAL,
  GET_AFFILIATE_LIST,
  GET_AFFILIATE_LINKS,
  GET_AFFILIATE_BY_ID,
  GET_AFFILIATE_CONFIG,
  RESET_AFFILIATE_STATE,
  UPDATE_AFFILIATE,
  UPDATE_AFFILIATE_REFERRAL,
  UPDATE_LANDING_PAGE_BINDING_SUCCESS,
  UPDATE_LANDING_PAGE_COMPONENT_BINDING_SUCCESS,
  UPDATE_SUCCESS,
  AFFILIATE_ADD_SUCCESS,
  UPDATE_FAIL,
  REQUEST_FAIL,
  REQUEST_SUCCESS,
  GET_TEMPLATE_BINDINGS,
  GET_COMPONENT_BINDINGS,
  GET_LANDING_PAGE,
  GET_LANDING_PAGE_BINDINGS,
  GET_LANDING_PAGES,
  GET_LANDING_PAGE_IMAGE_ASSETS,
  GET_LANDING_PAGE_VIDEO_ASSETS,
  BIND_LANDING_PAGE,
  ADD_LANDING_PAGE,
  DELETE_LANDING_PAGE,
  CLEAR_RESET_AFFILIATE_PASSWORD,
  RESET_AFFILIATE_PASSWORD,
  RESET_AFFILIATE_PASSWORD_REQUEST,
  UPDATE_AFFILIATE_PASSWORD_SUCCESS,
  CREATE_AFFILIATE_REFERRAL,
} from "./affiliate.types";
import { toTitleCase } from '../../utils/TitleCase';
// services
import AffilateService from "../../api/affiliate.service";
// models and toaster
import { toast } from "react-toastify";
import { AffiliateModel } from "../../admin/models/AffiliateModel";
import { UpdateLandingPageBindingDTO } from "../../shared/dto/updateLandingPageBinding.dto";
import { UpdateLandingPageComponentBindingDTO } from "../../shared/dto/updateLandingPageComponentBinding.dto";
import { LandingPageModel } from "../../shared/model/LandingPageModel";
import { LandingPageBindingModel } from "../../shared/model/LandingPageBindingModel";
import AffiliateService from "../../api/affiliate.service";
import { FilterModel } from "../../shared/model/FilterModel";
import { transformNameAndIdToOption } from "../../utils/DropdownOptions";
import { Dispatch } from 'redux';
import { LandingPageComponentBindingModel } from "../../shared/model/LandingPageComponentBindingModel";
import { Update } from "history";
import { LandingPageAssetType } from "../../enums/landing-page-asset-type.enum";
import { AffiliateReferralModel } from "../../admin/models/AffiliateReferralModel";
import { ChangePasswordModel } from "../../client/model/ChangePassword";
import { ResetPasswordRequestModel } from "../../shared/model/ResetPasswordRequest";



const handleRequest = async (
  dispatch: Dispatch,
  serviceFunction: (data: any, id?: string | number) => Promise<any>,
  successType: string,
  successMessage: string,
  data: any,
  id?: string | number
) => {
  try {
    const response = await serviceFunction(data, id);

    if (response.status === 201 || response.status === 200) {
      dispatch({
        payload: { user: data, id: id },
        type: successType,
      });

      toast.success(toTitleCase(successMessage));
      return Promise.resolve();
    }
  } catch (error) {
    const message =
      (error.response && error.response.data && error.response.data.message) ||
      error.message ||
      error.toString();

    toast.warning(message, { autoClose: false });
  }
};

export const updateLandingPageBinding: (
 affiliateId: number,
 binding: UpdateLandingPageBindingDTO,
) => AppThunk = (affiliateId, binding) => async (dispatch) => {
  handleRequest(dispatch, AffiliateService.updateLandingPageBinding, UPDATE_LANDING_PAGE_BINDING_SUCCESS, "Affiliate landing page binding successfully updated!", {
    ...binding
  }, affiliateId);
} 

export const updateLandingPageComponentBindings: (
 affiliateId: number,
 bindings: UpdateLandingPageComponentBindingDTO[],
) => AppThunk = (affiliateId, bindings) => async (dispatch) => {
  handleRequest(dispatch, AffiliateService.updateLandingPageComponentBindings, UPDATE_LANDING_PAGE_COMPONENT_BINDING_SUCCESS, "Affiliate landing page component bindings successfully updated!", [
    ...bindings
  ], affiliateId);
} 

export const updateAffilate: (
  data: AffiliateModel,
  id: number
) => AppThunk = (data, id) => async (dispatch) =>
  handleRequest(dispatch, AffiliateService.updateAffiliate, UPDATE_SUCCESS, "Affiliate successfully updated!", data, id);

export const updateAffiliateReferral: (
  affiliateReferralId: number,
  data: AffiliateReferralModel
) => AppThunk = (affiliateReferralId, data) => async (dispatch) =>
  handleRequest(dispatch, AffiliateService.updateAffiliateReferral, UPDATE_SUCCESS, "Affiliate referral successfully updated!", data, affiliateReferralId);

export const createAffiliateReferral: (
  data: AffiliateReferralModel
) => AppThunk = (data) => async (dispatch) =>
  handleRequest(dispatch, AffiliateService.createAffiliateReferral, CREATE_AFFILIATE_REFERRAL, "Affiliate referral successfully created!", data);

export const createAffiliate: (data: AffiliateModel) => AppThunk = (data) => async (dispatch) =>
  handleRequest(dispatch, AffiliateService.createAffiliate, AFFILIATE_ADD_SUCCESS, "Affiliate successfully created!", data);

export const sendAffiliateCredits = (transferringAffiliateId: number, receivingAffiliateId: number, amount: number): AppThunk =>  async (dispatch) => {
  try {
    const response = await AffiliateService.sendAffiliateCredits(transferringAffiliateId, receivingAffiliateId, amount);

    if (response.status === 200 || response.status === 201) {
      dispatch({
        type: REQUEST_SUCCESS,
      });
      toast.success("Affiliate credits successfully transferred!");
      return Promise.resolve();
    } else {
      const message =
        (response.data && response.data.message) ||
        "Transfer failed. Please try again.";
      toast.warning(message, { autoClose: false });
      return Promise.reject(message);
    }
  } catch (error) {
    dispatch({
      type: REQUEST_FAIL,
    });
    const message =
      (error.response &&
        error.response.data &&
        error.response.data.message) ||
      "An error occurred during transfer.";
    toast.warning(message, { autoClose: false });
    return Promise.reject(message);
  }
}
export const adjustAffiliateCredits = (affiliateId: number, amount: number, description: string): AppThunk =>  async (dispatch) => {
  try {
    const response = await AffiliateService.adjustAffiliateCredits(affiliateId, amount, description);

    if (response.status === 200 || response.status === 201) {
      dispatch({
        type: REQUEST_SUCCESS,
      });
      toast.success("Affiliate credits successfully adjusted!");
      return Promise.resolve();
    } else {
      const message =
        (response.data && response.data.message) ||
        "Adjustment failed. Please try again.";
      toast.warning(message, { autoClose: false });
      return Promise.reject(message);
    }
  } catch (error) {
    dispatch({
      type: REQUEST_FAIL,
    });
    const message =
      (error.response &&
        error.response.data &&
        error.response.data.message) ||
      "An error occurred during transfer.";
    toast.warning(message, { autoClose: false });
    return Promise.reject(message);
  }
}
export const transferAffiliateCredits = (transferringAffiliateId: number, receivingAffiliateId: number, amount: number): AppThunk =>  async (dispatch) => {
  try {
    const response = await AffiliateService.transferAffiliateCredits(transferringAffiliateId, receivingAffiliateId, amount);

    if (response.status === 200 || response.status === 201) {
      dispatch({
        type: REQUEST_SUCCESS,
      });
      toast.success("Affiliate credits successfully transferred!");
      return Promise.resolve();
    } else {
      const message =
        (response.data && response.data.message) ||
        "Transfer failed. Please try again.";
      toast.warning(message, { autoClose: false });
      return Promise.reject(message);
    }
  } catch (error) {
    dispatch({
      type: REQUEST_FAIL,
    });
    const message =
      (error.response &&
        error.response.data &&
        error.response.data.message) ||
      "An error occurred during transfer.";
    toast.warning(message, { autoClose: false });
    return Promise.reject(message);
  }
}
export const updateAffiliate =
  (data: AffiliateModel, id: number): AppThunk =>
    async (dispatch) => {
      try {
        const response = await AffiliateService.updateAffiliate(data, id);

        if (response.status === 200 || response.status === 201) {
          return "success";
        } else {
          const message =
            (response.data && response.data.message) ||
            "Registration failed. Please try again.";
          return message;
        }
      } catch (error) {
        dispatch({
          type: REQUEST_FAIL,
        });
        dispatch({
          type: UPDATE_FAIL,
        });
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          "An error occurred during update.";
        toast.warning(message, { autoClose: false });
        return message;
      }
    };
export const getAffiliateList =
  (data: FilterModel): AppThunk =>
    async (dispatch) => {
      return AffiliateService.getAffiliateList(data).then(
        (response) => {
          dispatch({
            type: GET_AFFILIATE_LIST,
            payload: {
              list: response.affiliateList,
              paginationData: response.paginationDetails,
            },
          });
          return Promise.resolve();
        },
        (error) => {
          const message =
            (error.response &&
              error.response.data &&
              error.response.data.message) ||
            error.message ||
            error.toString();
          toast.warning(message, { autoClose: false });
        }
      );
    };
export const getAffiliateReferralList =
  (affiliateId: number, data: FilterModel): AppThunk =>
    async (dispatch) => {
      return AffiliateService.getAffiliateReferralList(affiliateId, data).then(
        (response) => {
          dispatch({
            type: GET_AFFILIATE_LIST,
            payload: {
              list: response.affiliateReferralList,
              paginationData: response.paginationDetails,
            },
          });
          return Promise.resolve();
        },
        (error) => {
          const message =
            (error.response &&
              error.response.data &&
              error.response.data.message) ||
            error.message ||
            error.toString();
          toast.warning(message, { autoClose: false });
        }
      );
    };

export const getAffiliateLinks =
  (): AppThunk =>
    async (dispatch) => {
      return AffiliateService.getAffiliateLinks().then(
        (response) => {
          dispatch({
            type: GET_AFFILIATE_LINKS,
            payload: {
              affiliateLinkList: response
            },
          });
          return Promise.resolve();
        },
        (error) => {
          const message =
            (error.response &&
              error.response.data &&
              error.response.data.message) ||
            error.message ||
            error.toString();
          toast.warning(message, { autoClose: false });
        }
      );
    };

  export const getLandingPages = (): AppThunk => async (dispatch) => {
    return AffiliateService.getLandingPages().then(
      (response) => {
        dispatch({
          type: GET_LANDING_PAGES,
          payload: {
            landingPages: response,
          },
        });
        return Promise.resolve();
      },
      (error) => {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        toast.warning(message, { autoClose: false });
      }
    )
  }

  export const getLandingPageAssets = (affiliateId: number, assetType: LandingPageAssetType): AppThunk => async (dispatch) => {
    return AffiliateService.getLandingPageAssets(affiliateId, assetType).then(
      (response) => {
        dispatch({
          type: assetType === LandingPageAssetType.image ? GET_LANDING_PAGE_IMAGE_ASSETS : GET_LANDING_PAGE_VIDEO_ASSETS,
          payload: {
            landingPageAssets: response,
          },
        });
        return Promise.resolve();
      },
      (error) => {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        toast.warning(message, { autoClose: false });
      }
    )
  }

  export const bindLandingPage = (affiliateId: number, landingPageId: number): AppThunk => async (dispatch) => {
    return AffiliateService.bindLandingPage(affiliateId, landingPageId).then(
      (response) => {
        dispatch({
          type: BIND_LANDING_PAGE,
          payload: {
            landingPageAssets: response,
          },
        });
        return Promise.resolve();
      },
      (error) => {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        toast.warning(message, { autoClose: false });
      }
    )
  }

  const handleResponse = async (promise, successAction, dispatch) => {
  try {
    const response = await promise;
    dispatch({
      type: successAction,
      payload: { affiliate: response },
    });
    return Promise.resolve();
  } catch (error) {
    const message =
      (error.response &&
        error.response.data &&
        error.response.data.message) ||
      error.message ||
      error.toString();

    toast.warning(message, { autoClose: false });
    return Promise.reject();
  }
};

export const getAffiliateConfig = (): AppThunk => async (dispatch) => {
  return AffiliateService.getAffiliateConfig().then(
    (response) => {
      dispatch({
        type: GET_AFFILIATE_CONFIG,
        payload: { affiliateConfig: response },
      });
      return Promise.resolve();
    },
    (error) => {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        error.message ||
        error.toString();
      toast.warning(message, { autoClose: false });
    }
  )
};

export const getAffiliateById = (id: number): AppThunk => async (dispatch) => {
  return handleResponse(AffiliateService.getAffiliateById(id), GET_AFFILIATE_BY_ID, dispatch);
};

export const getLandingPageById = (id: number): AppThunk => async (dispatch) => {
  try {
    const response = await AffiliateService.getLandingPageById(id);
    dispatch({
      type: GET_LANDING_PAGE,
      payload: { landingPage: response }
    });
    return Promise.resolve();
  } catch(error) {
    const message =
      (error.response &&
        error.response.data &&
        error.response.data.message) ||
      error.message ||
      error.toString();
      toast.warning(message, { autoClose: false });
      return Promise.reject();
  }
}

export const getDefaultLandingPageBinding = (name: string): AppThunk => async (dispatch) => {
  try {
    const response = await AffiliateService.getDefaultLandingPageBinding(name);
    dispatch({
      type: GET_LANDING_PAGE_BINDINGS,
      payload: { landingPageBinding: response }
    });
    return Promise.resolve();
  } catch(error) {
    const message =
      (error.response &&
        error.response.data &&
        error.response.data.message) ||
      error.message ||
      error.toString();
    toast.warning(message, { autoClose: false });
    return Promise.reject();
  }
}

export const getLandingPage = (affiliateId: number): AppThunk => async (dispatch) => {
  try {
    const response = await AffiliateService.getLandingPage(affiliateId);
    dispatch({
      type: GET_LANDING_PAGE_BINDINGS,
      payload: { landingPageBinding: response }
    });
    return Promise.resolve();
  } catch(error) {
    const message =
      (error.response &&
        error.response.data &&
        error.response.data.message) ||
      error.message ||
      error.toString();
      toast.warning(message, { autoClose: false });
      return Promise.reject();
  }
}

export const addLandingPage = (data: LandingPageModel): AppThunk => async (dispatch) => {
  try {
    const response = await AffiliateService.addLandingPage(data);
    dispatch({
      type: ADD_LANDING_PAGE,
      payload: { landingPage: response }
    });
    return Promise.resolve();
  } catch(error) {
    const message =
      (error.response &&
        error.response.data &&
        error.response.data.message) ||
      error.message ||
      error.toString();
      toast.warning(message, { autoClose: false });
      return Promise.reject();
  }
}

export const deleteLandingPage =
  (id: number): AppThunk =>
    async (dispatch) => {
      return AffiliateService.deleteLandingPage(id).then(
        (response) => {
          dispatch({
            type: DELETE_LANDING_PAGE,
          });
          // toast.success(toTitleCase(" have successfully deleted ...!"));
          return Promise.resolve();
        },
        (error) => {
          const message =
            (error.response &&
              error.response.data &&
              error.response.data.message) ||
            error.message ||
            error.toString();

          toast.warning(message, { autoClose: false });
        }
      );
    };

export const getTemplateBindings = (id: number): AppThunk => async (dispatch) => {
  try {
    const response = await AffiliateService.getTemplateBindings(id);
    dispatch({
      type: GET_TEMPLATE_BINDINGS,
      payload: { templateBindings: response }
    });
    return Promise.resolve();
  } catch(error) {
    const message =
      (error.response &&
        error.response.data &&
        error.response.data.message) ||
      error.message ||
      error.toString();
      toast.warning(message, { autoClose: false });
      return Promise.reject();
  }
};

export const deleteAffiliate =
  (id: number): AppThunk =>
    async (dispatch) => {
      return AffiliateService.deleteAffiliate(id).then(
        (response) => {
          dispatch({
            type: DELETE_AFFILIATE,
          });
          // toast.success(toTitleCase(" have successfully deleted ...!"));
          return Promise.resolve();
        },
        (error) => {
          const message =
            (error.response &&
              error.response.data &&
              error.response.data.message) ||
            error.message ||
            error.toString();

          toast.warning(message, { autoClose: false });
        }
      );
    };

export const deleteAffiliateReferral =
  (id: number): AppThunk =>
    async (dispatch) => {
      return AffiliateService.deleteAffiliateReferral(id).then(
        (response) => {
          dispatch({
            type: DELETE_AFFILIATE_REFERRAL,
          });
          // toast.success(toTitleCase(" have successfully deleted ...!"));
          return Promise.resolve();
        },
        (error) => {
          const message =
            (error.response &&
              error.response.data &&
              error.response.data.message) ||
            error.message ||
            error.toString();

          toast.warning(message, { autoClose: false });
        }
      );
    };

    //  fall_back
export const resetAffiliateState =
  (): AppThunk =>
    async (dispatch) => {
      dispatch({
        type: RESET_AFFILIATE_STATE,
      });

    };

export const updatePassword =
  (data: ChangePasswordModel): AppThunk =>
  async (dispatch) => {
    return AffiliateService.updatePassword(data).then(
      (response) => {
        dispatch({
          payload: { currentUser: data },
          type: UPDATE_AFFILIATE_PASSWORD_SUCCESS,
        });
        dispatch({
          type: REQUEST_SUCCESS,
        });
        toast.success(toTitleCase("Password Updated Successfully"));
        return Promise.resolve();
      },
      (error) => {
        dispatch({
          type: REQUEST_FAIL,
        });
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        toast.warning(message, { autoClose: false });
        return Promise.reject();
      }
    );
  };
