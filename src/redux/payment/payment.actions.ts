import { AppThunk } from "../store";
import { toast } from "react-toastify";
import PaymentService from "../../api/payment.service";
import { LocationInfoObject } from "../../shared/model/Location";
import { AppDispatch } from "../store";
import {
  CLEAR_BILLING_ADDRESS,
  DELETE_CARD,
  GET_BILLING_ADDRESS,
  GET_BILLING_ADDRESS_BY_CARD_ID,
  GET_PAYMENT_CARD_LIST,
  SAVE_CARD_SUCCESS,
  SET_PAYING_CARD_ID,
  UPDATE_CARD_SUCCESS,
} from "./payment.types";
import { toTitleCase } from "../../utils/TitleCase";
// import { FormCreditCardEdit } from "../../client/components/CreditCard/CreditCardSchema";

//email verification
export const saveCard = (card_data:any,id?:number) => {
  return (dispatch: AppDispatch) => {
    return PaymentService.saveCard(card_data,id).then(
      (response) => {
        dispatch({
          type: SAVE_CARD_SUCCESS,
        });
        dispatch({
          type: GET_PAYMENT_CARD_LIST,
          payload: { cardList: response.data.data },
        });
        // toast.success(toTitleCase("Card Added Succesfully"));
        //return Promise.resolve();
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
};
export const updateCard = (cardData, id: number,userId?:number) => {
  return (dispatch: AppDispatch) => {
    return PaymentService.updateCard(cardData, id,userId).then(
      (response) => {
        toast.success(toTitleCase("Card Updated Successfully"));
        dispatch(getPaymentCardList(userId));
        //return Promise.resolve();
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
};
//delete credit card
export const deleteCard = (cardId: number,userId?:number): AppThunk =>
  async (dispatch) => {
    return PaymentService.deleteCreditCardByID(cardId,userId).then(
      (response) => {
        dispatch({
          type: DELETE_CARD,

        });
        // toast.success(toTitleCase("Payement card List Fetched Successfully ...!"));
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


//get card list
export const getPaymentCardList = (childAccountId = null,userId?:number): AppThunk =>
  async (dispatch) => {

    return PaymentService.getPaymentCardList(childAccountId,userId).then(
      (response) => {
        dispatch({
          type: GET_PAYMENT_CARD_LIST,
          payload: { cardList: response.data },
        });
        // toast.success(toTitleCase("Payement card List Fetched Successfully ...!"));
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

//get billing address by ID 
export const getCreditCardBillingAddressByID = (cardId: number,id?:number): AppThunk =>
  async (dispatch) => {
    return PaymentService.getCreditCardBillingAddressByID(cardId,id).then(
      (response) => {
        dispatch({
          type: GET_BILLING_ADDRESS_BY_CARD_ID,
          payload: { billingAddress: response.data },
        });
        // toast.success(toTitleCase("Payement card List Fetched Successfully ...!"));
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

// get billing address credit card 
export const getBillingAddress = (locationData: LocationInfoObject): AppThunk =>
  async (dispatch) => {
    const { formattedAddress, postalCode, state, city } = locationData.address;
    dispatch({
      type: GET_BILLING_ADDRESS,
      payload: {
        formattedAddress,
        postalCode,
        state,
        city,
      },
    });

  };

//clear billing address credit card
export const clearBillingAddress = (): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: CLEAR_BILLING_ADDRESS,
    });
  };
//clear billing address credit card
export const setPayingCardId = (cardId:number): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: SET_PAYING_CARD_ID,
      payload: {cardId}
    });
  };
