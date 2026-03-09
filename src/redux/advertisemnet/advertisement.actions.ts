// store
import { AppThunk } from "../store";
import {
  ADD_ADVERTISEMENT,
  DELETE_ADVERTISEMENT,
  EDIT_ADVERTISEMENT,
  GET_ADVERTISEMENT_LIST,
  RESET_ADVERTISEMENT_STATE,
  SELECTED_ADVERTISEMENT,
} from "./advertisment.types";

// services
import AdvertisementService from "../../api/advertisemnet.service";
// util
import { toTitleCase } from "../../utils/TitleCase";
// models and toaster
import { AdvertisementModel } from "../../shared/model/Advertisement";
import { FilterModel } from "../../shared/model/FilterModel";
import { toast } from "react-toastify";

//get advertisement list
export const getAdvertisementList =
  (data: FilterModel): AppThunk =>
  async (dispatch) => {
    return AdvertisementService.getAdvertisementList(data).then(
      (response) => {
        dispatch({
          type: GET_ADVERTISEMENT_LIST,
          payload: {
            advertisementData: response.advertisementsList,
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
export const getAdvertisementById =
  (id: number): AppThunk =>
  async (dispatch) => {
    return AdvertisementService.getAdvertisementById(id).then(
      (response) => {
        dispatch({
          type: SELECTED_ADVERTISEMENT,
          payload: { selectedAdvertisement: response },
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

  export const addAdvertisement = (data: AdvertisementModel): AppThunk => {
    return async (dispatch) => {
      try {
        const response = await AdvertisementService.addAdvertisement(data);
  
        if (response.status === 200 || response.status === 201) {
          dispatch({
            type: ADD_ADVERTISEMENT,
            payload: { advertisementData: response.data.data },
          });
        } else {
          const message =
            (response.data && response.data.message) ||
            "Advertisement creation failed. Please try again.";
          const errorMessage = toTitleCase(message);
          throw errorMessage; // Throw an error for the error case
        }
      } catch (error) {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          "An error occurred during advertisement creation.";
        const errorMessage = toTitleCase(message);
        throw errorMessage; // Throw an error for the error case
      }
    };
  };
  
  export const editAdvertisement = (
    data: AdvertisementModel,
    advertisementId: number
  ): AppThunk => {
    return async (dispatch) => {
      try {
        const response = await AdvertisementService.editAdvertisement(
          data,
          advertisementId
        );
        if (response.status === 200 || response.status === 201) {
          dispatch({
            type: EDIT_ADVERTISEMENT,
          });
        } else {
          const message =
            (response.data && response.data.message) ||
            "Advertisement update failed. Please try again.";
          const errorMessage = toTitleCase(message);
          throw errorMessage; // Throw an error for the error case
        }
      } catch (error) {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          "An error occurred during advertisement updating.";
        const errorMessage = toTitleCase(message);
        throw errorMessage; // Throw an error for the error case
      }
    };
  };
  
  export const deleteAdvertisement = (advertisementId: number): AppThunk => {
    return async (dispatch) => {
      try {
        const response = await AdvertisementService.deleteAdvertisement(
          advertisementId
        );
        if (response.status === 200 || response.status === 201) {
          dispatch({
            type: DELETE_ADVERTISEMENT,
            payload: { advertisementId: advertisementId },
          });
        } else {
          const message =
            (response.data && response.data.message) ||
            "Advertisement delete failed. Please try again.";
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
  export const resetAdvertisementState =
  (): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: RESET_ADVERTISEMENT_STATE,
    });

  };