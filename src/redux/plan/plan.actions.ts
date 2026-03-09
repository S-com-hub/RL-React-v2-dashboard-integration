// store
import {
  ADD_PARENT_PRODUCT_TO_PLAN,
  CLEAR_SELECTED_PLAN,
  DELETE_CUSTOM_PACKAGE,
  DELETE_PACKAGE_SERVICE_VARIANT,
  FETCH_PLANS,
  FETCH_PLAN_PRODUCTS_VARIANT,
  FETCH_PLAN_PRODUCT_VARIANT_LIST,
  GET_PACKAGE_BY_ID,
  PACKAGE_ADDED,
  PACKAGE_CREATE_TOGGLE_STATUS,
  PACKAGE_PRODUCT_VARIANTS_ADDED,
  PACKAGE_PRODUCT_VARIANTS_EDITED,
  PRODUCT_VARIANT_ADDED_SUCCESSFULLY,
  RESET_PLAN_STATE,
  RESET_SELECTED_PLAN_PRODUCT_VARIANT_LIST,
  RESET_SERVICE_STATE,
  SET_PLAN_PRODUCTS,
  SET_SELECTED_PLAN,
  TOGGLE_PRODUCT_VARIANT_ADD,
  UPDATE_PLAN_PRODUCT_VARIANT_BY_ID,
  UPDATE_SELECTED_PLAN,
} from "./plan.types";
import { AppThunk } from "../store";
// services
import ProductService from "../../api/product.service";
// models and toaster
import { toast } from "react-toastify";
import { PackageModel } from "../../shared/model/Package";
import { AddOnModel } from "../../shared/model/AddOn";
import { PlanRequestModel } from "../../client/model/PlanRequestModel";
import { FilterModel } from "../../shared/model/FilterModel";
import { PackageProductVariantRequestModel } from "../../admin/models/PackageProductVariant";
import { PackageDeleteVariantRequestModel } from "../../admin/models/PackageDeleteVariantRequest";
import { REQUEST_FAIL, REQUEST_SUCCESS } from "../status/status.types";
import { toTitleCase } from "../../utils/TitleCase";

export const getPlansAdmin = (): AppThunk => async (dispatch) => {
  return ProductService.getPackageListAdmin().then(
    (response: any) => {
      dispatch({
        type: FETCH_PLANS,
        payload: { plans: response },
      });
      // toast.success(toTitleCase("Plans fetched successfully...!"));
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
      //return Promise.reject();
    }
  );
};
export const addPackage =
  (data: PackageProductVariantRequestModel): AppThunk =>
  async (dispatch) => {
    return ProductService.addPackage(data).then(
      (response: any) => {
        if (
          (response.data && response.data.status === 200) ||
          response.data.status === 201
        ) {
          dispatch({ type: PACKAGE_ADDED, });
          dispatch({ type: REQUEST_SUCCESS, });

        }
        toast.success(toTitleCase("Package Added Successfully!"));
        return Promise.resolve();
      },
      (error) => {
        dispatch({ type: REQUEST_FAIL, });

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

// add package product variants
export const addProductVariantsToPackage =
  (data: PackageProductVariantRequestModel): AppThunk =>
  async (dispatch) => {
    return ProductService.addProductVariantsToPackage(data).then(
      (response: any) => {
        if (response.status === 201) {
          dispatch({
            type: PACKAGE_PRODUCT_VARIANTS_ADDED,
          });
          dispatch({
            type: PRODUCT_VARIANT_ADDED_SUCCESSFULLY,
          });
          toast.success(toTitleCase("Product Variants Added Successfully!"));
        }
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
export const getProductVariantsToPackage =
  (selectedPlanProductVariantList: AddOnModel[]): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: FETCH_PLAN_PRODUCT_VARIANT_LIST,
      payload: { selectedPlanProductVariantList },
    });
  };


// edit package product variants
export const editProductVariantsToPackage =
  (data: PackageProductVariantRequestModel): AppThunk =>
  async (dispatch) => {
    return ProductService.editProductVariantsToPackage(data).then(
      (response: any) => {
        dispatch({
          type: PACKAGE_PRODUCT_VARIANTS_EDITED,
        });

        dispatch({
          type: REQUEST_SUCCESS,
        });

        if (data.isSwap) {
          toast.success(toTitleCase("Successfully swapped the packages!"));
        } else {
          toast.success(
            toTitleCase(`Package ${data.name} successfully  updated!`)
          );
        }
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
      }
    );
  };

// delete package product variant
export const deletePackageProductVariant =
  (data: PackageDeleteVariantRequestModel): AppThunk =>
  async (dispatch) => {
    return ProductService.deletePackageProductVariant(data).then(
      (response) => {
        dispatch({
          type: DELETE_PACKAGE_SERVICE_VARIANT,
        });
        toast.success(
          toTitleCase(
            "Selected package service variant have successfully deleted ...!"
          )
        );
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
// delete package product variant
export const deleteCustomPackage =
  (package_id: number): AppThunk =>
  async (dispatch) => {
    return ProductService.deleteCustomPackage(package_id).then(
      (response) => {
        dispatch({
          type: DELETE_CUSTOM_PACKAGE,
        });
        toast.success(
          toTitleCase("Custom package successfully deleted ...!")
        );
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
    ).catch(error => {
      console.error(error);
    });
  };

// get plans to the customer
export const getPlans =
  (data: PlanRequestModel): AppThunk =>
  async (dispatch) => {
    return ProductService.getPackageList(data).then(
      (response: any) => {
        dispatch({
          type: FETCH_PLANS,
          payload: { plans: response },
        });
        // toast.success(toTitleCase("Plans fetched successfully...!"));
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
        //return Promise.reject();
      }
    );
  };

// set selected plan
export const setSelectedPlan =
  (data: PackageModel): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: SET_SELECTED_PLAN,
      payload: { selectedPlan: data },
    });
    // toast.success(toTitleCase("Plan" + data.name + "selected"));
  };

export const setPlanProducts =
  (data: AddOnModel[]): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: SET_PLAN_PRODUCTS,
      payload: { planProductList: data },
    });
  };

// get package by Id
export const getPackageById =
  (package_id: number): AppThunk =>
  async (dispatch) => {
    return ProductService.getPackageById(package_id).then(
      (response: any) => {
        dispatch({
          type: GET_PACKAGE_BY_ID,
          payload: { package: response.data.data },
        });
        // toast.success(toTitleCase("Sqft list fetched successfully...!"));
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

// get service by id
export const getProductVariantsByPackageId =
  (id: number, filterData: FilterModel): AppThunk =>
  async (dispatch) => {
    return ProductService.getProductVariantsByPackageId(id, filterData).then(
      (response) => {
        dispatch({
          type: FETCH_PLAN_PRODUCTS_VARIANT,
          payload: { planProductList: response },
        });
        // toast.success(toTitleCase(response.name + " have  selected"));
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

export const toggleServiceVariantAddedStatus =
  (): AppThunk => async (dispatch) => {
    dispatch({
      type: TOGGLE_PRODUCT_VARIANT_ADD,
    });
  };

export const togglePackageCreateStatus = (): AppThunk => async (dispatch) => {
  dispatch({
    type: PACKAGE_CREATE_TOGGLE_STATUS,
  });
};

export const updateSelectedPlan =
  (amount: number): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: UPDATE_SELECTED_PLAN,
      payload: { amount },
    });

    // toast.success(toTitleCase(" Distance Charge Added"));
  };
export const addParentProductToPlan =
  (product: AddOnModel): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: ADD_PARENT_PRODUCT_TO_PLAN,
      payload: { product },
    });

    // toast.success(toTitleCase(" Distance Charge Added"));
  };

// reset variant
export const resetPlanState = 
(): AppThunk => async (dispatch) => {
  dispatch({
    type: RESET_PLAN_STATE,
  });
};
export const clearSelectedPlan = 
(): AppThunk => async (dispatch) => {
  dispatch({
    type: CLEAR_SELECTED_PLAN,
  });
};

export const resetSelectedPlanProductVariantList =
  (): AppThunk => async (dispatch) => {
    dispatch({
      type: RESET_SELECTED_PLAN_PRODUCT_VARIANT_LIST,
    });
  };

export const updateSelectedPlanProductVariantById =
  (data:AddOnModel): AppThunk => async (dispatch) => {
    dispatch({
      type: UPDATE_PLAN_PRODUCT_VARIANT_BY_ID,
      payload:{addonData:data}
    });
  };
