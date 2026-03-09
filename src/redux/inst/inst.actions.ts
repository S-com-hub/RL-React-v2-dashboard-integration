// redux

import InstService from "../../api/inst.service";
import { AppThunk } from "../store";
import { toast } from "react-toastify";
import {
  ADD_TO_LOCKBOX_ITEM_LIST_NEW,
  ADD_TO_RENTAL_RIDER_ITEM_LIST_NEW,
  ADD_TO_RIDER_ITEM_LIST_NEW,
  ADD_TO_SIGN_ITEM_LIST_NEW,
  FLUSH_MISSING_INVENTORY,
  COMMIT_MISSING_INVENTORY,
  FETCH_LOCKBOX_LIST_NEW,
  FETCH_RENTAL_RIDER_LIST_NEW,
  FETCH_RIDER_LIST_NEW,
  FETCH_SIGN_LIST_NEW,
  REMOVE_FROM_LOCKBOX_ITEM_LIST_NEW,
  REMOVE_FROM_RENTAL_RIDER_ITEM_LIST_NEW,
  REMOVE_FROM_RIDER_ITEM_LIST_NEW,
  REMOVE_FROM_SIGN_ITEM_LIST_NEW,
  REMOVE_INV_ITEM_FROM_CART,
  REMOVE_INV_ITEM_ONLY,
  REMOVE_POST,
  SINGLE_INV_ITEM_ONLY, CLEAR_RENTAL_RIDER_SELECTIONS, UPDATE_RIDER_PREFERENCE, UPDATE_RENTAL_RIDER_PREFERENCE,
  MAKE_LOCKBOX_STATE_DEFAULT,
  MAKE_SIGN_STATE_DEFAULT,
  MAKE_RIDER_STATE_DEFAULT,
  RESET_INST_STATE,
} from "./inst.types";
import { MissingInventory, MissingInventoryList } from "./missing-inventory";

// sign

//get advertisement list
export const getSignList = (zip_code?): AppThunk => async (dispatch) => {
  return InstService.getSignList(zip_code).then(
    (response) => {
      dispatch({
        type: FETCH_SIGN_LIST_NEW,
        payload: {
          signList: response.signList,
          // paginationData: response.paginationDetails,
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


export const incrementSignCount =
  (id: number, postType: any): AppThunk =>
    async (dispatch) => {
      dispatch({
        type: ADD_TO_SIGN_ITEM_LIST_NEW,
        payload: { id, postType },
      });
    };
export const decrementSignCount =
  (id: number, postType: any): AppThunk =>
    async (dispatch) => {
      dispatch({
        type: REMOVE_FROM_SIGN_ITEM_LIST_NEW,
        payload: { id, postType },
      });
    };
export const commitMissingInventory =
  (missingInventoryState: MissingInventoryList): AppThunk =>
    async (dispatch) => {
      dispatch({
        type: COMMIT_MISSING_INVENTORY,
        payload: { missingInventoryState }
      })
    }

export const flushMissingInventory =
  (): AppThunk =>
    async (dispatch) => {
      dispatch({
        type: FLUSH_MISSING_INVENTORY,
        payload: {}
      })
    }

//get rider list
export const getRiderList = (zip_code?): AppThunk => async (dispatch) => {
  return InstService.getRiderList(zip_code).then(
    (response) => {
      dispatch({
        type: FETCH_RIDER_LIST_NEW,
        payload: {
          riderList: response.riderList,
          // paginationData: response.paginationDetails,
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

export const incrementRiderCount =
  (id: number, postType: any): AppThunk =>
    async (dispatch) => {
      dispatch({
        type: ADD_TO_RIDER_ITEM_LIST_NEW,
        payload: { id, postType },
      });
    };
export const decrementRiderCount =
  (id: number, postType: any): AppThunk =>
    async (dispatch) => {
      dispatch({
        type: REMOVE_FROM_RIDER_ITEM_LIST_NEW,
        payload: { id, postType },
      });
    };

export const updateRiderPreference =
  (typeId: number, preference: string): AppThunk => async (dispatch) => {
    dispatch({
      type: UPDATE_RIDER_PREFERENCE,
      payload: { typeId, preference },
    })
  }

// rental rider
//get rider list
export const getRentalRiderList = (marketId: number): AppThunk => async (dispatch) => {
  return InstService.getRentalRiderList(marketId).then(
    (response) => {
      dispatch({
        type: FETCH_RENTAL_RIDER_LIST_NEW,
        payload: {
          rentalRiderList: response.rentalRiderList,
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

export const incrementRentalRiderCount =
  (id: number): AppThunk =>
    async (dispatch) => {
      dispatch({
        type: ADD_TO_RENTAL_RIDER_ITEM_LIST_NEW,
        payload: { id },
      });
    };
export const decrementRentalRiderCount =
  (id: number): AppThunk =>
    async (dispatch) => {
      dispatch({
        type: REMOVE_FROM_RENTAL_RIDER_ITEM_LIST_NEW,
        payload: { id },
      });
    };

export const clearRentalRiderSelection =
  (): AppThunk => async (dispatch) => {
    dispatch({
      type: CLEAR_RENTAL_RIDER_SELECTIONS,
      payload: {},
    });
  };

export const updateRentalRiderPreference =
  (typeId: number, preference: string): AppThunk => async (dispatch) => {
    dispatch({
      type: UPDATE_RENTAL_RIDER_PREFERENCE,
      payload: { typeId, preference },
    })
  }

// sign

//get advertisement list
export const getLockboxList = (zip_code?): AppThunk => async (dispatch) => {
  return InstService.getLockboxList(zip_code).then(
    (response) => {
      dispatch({
        type: FETCH_LOCKBOX_LIST_NEW,
        payload: {
          lockboxList: response.lockboxList,
          // paginationData: response.paginationDetails,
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

export const incrementLockboxCount =
  (id: number, postType: any): AppThunk =>
    async (dispatch) => {
      dispatch({
        type: ADD_TO_LOCKBOX_ITEM_LIST_NEW,
        payload: { id, postType },
      });
    };

export const decrementLockboxCount =
  (id: number, postType: any): AppThunk =>
    async (dispatch) => {
      dispatch({
        type: REMOVE_FROM_LOCKBOX_ITEM_LIST_NEW,
        payload: { id, postType },
      });
    };

// remove post

export const removePost =
  (postType: any): AppThunk =>
    async (dispatch) => {
      dispatch({
        type: REMOVE_POST,
        payload: { postType },
      });
    };

export const removeInventoryItemFromCart =
  (invType: any, id: any): AppThunk =>
    async (dispatch) => {
      dispatch({
        type: REMOVE_INV_ITEM_FROM_CART,
        payload: { invType, id },
      });
    };


export const singleInvItemOnly = (): AppThunk => async (dispatch) => {
  dispatch({
    type: SINGLE_INV_ITEM_ONLY,
  });
};
export const removeInvItemOnly = (type: any): AppThunk => async (dispatch) => {
  dispatch({
    type: REMOVE_INV_ITEM_ONLY,
    payload: { type },
  });
};

export const makeLockboxStateDefault = (): AppThunk => async (dispatch) => {
  dispatch({
    type: MAKE_LOCKBOX_STATE_DEFAULT,
  });
};

export const makeSignStateDefault = (): AppThunk => async (dispatch) => {
  dispatch({
    type: MAKE_SIGN_STATE_DEFAULT,
  });
}

export const makeRiderStateDefault = (): AppThunk => async (dispatch) => {
  dispatch({
    type: MAKE_RIDER_STATE_DEFAULT,
  });
}

export const resetInstState = 
(): AppThunk => async (dispatch) => {
  dispatch({
    type: RESET_INST_STATE,
  });
};