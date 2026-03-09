// store
import { AppThunk } from "../store";

// modal and toaster
import { TOGGLE_REQUEST_STATUS, TOGGLE_REQUEST_STATUS_OTHER_CONTACTS, TOGGLE_STATE_CHANGE, TOGGLE_STATE_CHANGE_OTHER_CONTACTS } from "./status.types";

//get market list
export const toggleRequestStatus = (): AppThunk => async (dispatch) => {
  dispatch({
    type: TOGGLE_REQUEST_STATUS,
  });
};
//get market list
export const toggleStateChange = (data: any): AppThunk => async (dispatch) => {
  dispatch({
    type: TOGGLE_STATE_CHANGE,
    payload: { stateChangeVariable: data }
  });
};
export const toggleRequestStatusOtherContact = (): AppThunk => async (dispatch) => {
  dispatch({
    type: TOGGLE_REQUEST_STATUS_OTHER_CONTACTS,
  });
};
//get market list
export const toggleStateChangeOtherContact = (data: any): AppThunk => async (dispatch) => {
  dispatch({
    type: TOGGLE_STATE_CHANGE_OTHER_CONTACTS,
    payload: { stateChangeVariable: data }
  });
};
