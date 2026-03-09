// state
import { AppThunk } from "../store";
import {
  ADD_PICKUP,
  CLEAR_PICKUP_ADDRESS,
  FAIL,
  GET_PICKUP_ADDRESS,
  SUCCESS,
  TOGGLE_STATUS,
} from "./pickup.types";

// service
import UserService from "../../api/user.service";
// model and toast
import { toast } from "react-toastify";
import { InventoryPickupModel } from "../../client/model/InventoryPickup";
import { LocationInfoObject } from "../../shared/model/Location";

//TODO: we need to make every actions async awaitin order to get rid of the app dispatch type errors

export const addPickup =
  (propertyData: InventoryPickupModel): AppThunk =>
  async (dispatch) => {
    try{
      const response = await UserService.setInventoryPickup(propertyData);
      if (response.status === 200 || response.status === 201) {
        dispatch({
          type: ADD_PICKUP,
          payload: { propertyData },
        });
        dispatch({
          type: SUCCESS,
        });
        return "success";
      } else {
        const message =
          (response.data && response.data.message) ||
          "Pickup form failed. Please try again.";
        return message;
      }
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        "An error occurred during pickup.";
      toast.warning(message, { autoClose: false });
      dispatch({
        type: FAIL,
      });
      return message;
    }
  };

export const getPickupAddress =
  (locationData: LocationInfoObject): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: GET_PICKUP_ADDRESS,
      payload: {
        locationData,
      },
    });
  };

export const clearPickupAddress = (): AppThunk => async (dispatch) => {
  dispatch({
    type: CLEAR_PICKUP_ADDRESS,
  });
};

export const togglePickupAddressStatus = (): AppThunk => async (dispatch) => {
  dispatch({
    type: TOGGLE_STATUS,
  });
};
