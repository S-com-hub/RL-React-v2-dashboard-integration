// store
import { AppThunk } from "../store";
import {
  ADD_DISCOUNT,
  DELETE_DISCOUNT,
  EDIT_DISCOUNT,
  GET_DISCOUNT_LIST,
  RESET_DISCOUNT_STATE,
  SELECTED_DISCOUNT,
} from "./discount.types";

// services
import DiscountCodeService from "../../api/discount.service";
// util
import { toTitleCase } from "../../utils/TitleCase";
// models and toaster
import { DiscountCodeModel } from "../../admin/models/DiscountCode";
import { FilterModel } from "../../shared/model/FilterModel";
import { toast } from "react-toastify";

//get advertisement list
export const getDiscountList =
  (data: FilterModel): AppThunk =>
  async (dispatch) => {
    return DiscountCodeService.getDiscountCodesList(data).then(
      (response) => {
        dispatch({
          type: GET_DISCOUNT_LIST,
          payload: {
            discountData: response.discountCodeList,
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
        return Promise.reject();
      }
    );
  };

// get advertisement det by id
export const getDiscountById =
  (id: number): AppThunk =>
  async (dispatch) => {
    return DiscountCodeService.getDiscountCodeById(id).then(
      (response) => {
        dispatch({
          type: SELECTED_DISCOUNT,
          payload: { selectedDiscount: response },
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

  export const addDiscount = (data: DiscountCodeModel): AppThunk => {
    return async (dispatch) => {
      try {
        const response = await DiscountCodeService.addDiscountCode(data);
  
        if (response.status === 200 || response.status === 201) {
          dispatch({
            type: ADD_DISCOUNT,
            payload: { discountData: response.data.data },
          });
  
          // Return success message
          return 'success';
        } else {
          const message =
            (response.data && response.data.message) ||
            "Discount creation failed. Please try again.";
          const errorMessage = toTitleCase(message);
  
          // Return error message
          return errorMessage;
        }
      } catch (error) {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          "An error occurred during discount creation.";
        const errorMessage = toTitleCase(message);
  
        // Toast warning in case of error
        toast.warning(errorMessage, { autoClose: false });
  
        // Return error message
        return errorMessage;
      }
    };
  };
  
  
  export const editDiscount = (
    data: DiscountCodeModel,
    discountCodeId: number
  ): AppThunk => {
    return async (dispatch) => {
      try {
        const response = await DiscountCodeService.editDiscountCode(
          data,
          discountCodeId
        );
  
        if (response.status === 200 || response.status === 201) {
          dispatch({
            type: EDIT_DISCOUNT,
          });
  
          // Return success message
          return 'success';
        } else {
          const message =
            (response.data && response.data.message) ||
            "Discount update failed. Please try again.";
          const errorMessage = toTitleCase(message);
  
          // Return error message
          return errorMessage;
        }
      } catch (error) {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          "An error occurred during discount updating.";
        const errorMessage = toTitleCase(message);
  
        // Return error message
        return errorMessage;
      }
    };
  };
  
  
  export const deleteDiscount = (discountCodeId: number): AppThunk => {
    return async (dispatch) => {
      try {
        const response = await DiscountCodeService.deleteDiscountCode(
          discountCodeId
        );
        if (response.status === 200 || response.status === 201) {
          dispatch({
            type: DELETE_DISCOUNT,
            payload: { discountCodeId: discountCodeId },
          });
        } else {
          const message =
            (response.data && response.data.message) ||
            "Discount delete failed. Please try again.";
          const errorMessage = toTitleCase(message);
          throw errorMessage; // Throw an error for the error case
        }
      } catch (error) {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          "An error occurred during advertisement deletion.";
        const errorMessage = toTitleCase(message);
        throw errorMessage; // Throw an error for the error case
      }
    };
  };

//  fall_back
  export const resetDiscountState =
  (): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: RESET_DISCOUNT_STATE,
    });

  };