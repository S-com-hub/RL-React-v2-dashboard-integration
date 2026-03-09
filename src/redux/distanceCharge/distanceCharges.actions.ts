// store
import { AppThunk } from "../store";

import { toast } from "react-toastify";
import { GET_DISTANCE_CHARGE_LIST } from "./distanceCharge.types";


//get distance charge list
export const getDistanceCharge = (): AppThunk => async (dispatch) => {
    // return DistanceChargeService.getDistanceChargesList().then(
    //   (response) => {
    //     dispatch({
    //       type: GET_DISTANCE_CHARGE_LIST,
    //       payload: { discountCodesList: response.data },
    //     });
    //     toast.success(toTitleCase("Discount Code List Fetched Successfully ...!");
    //     return Promise.resolve();
    //   },
    //   (error) => {
    //     const message =
    //       (error.response &&
    //         error.response.data &&
    //         error.response.data.message) ||
    //       error.message ||
    //       error.toString();

    //     toast.warning(message);
    //     return Promise.reject();
    //   }
    // );
};