// import { FormCreditCardEdit } from "../client/components/CreditCard/CreditCardSchema";
import axiosInstance from "./interceptors/axios";
import { getLocalAccessToken } from "./token.service";

// verify email
//TODO
const saveCard = async (card_data, id?:number) => {
  const url = id ? `/user/save-card?id=${id}` : "/user/save-card";
  const response = await axiosInstance.post(url,
    card_data
  );
  return response;
};
// update card
const updateCard = async (cardData: any, cardId: number, userId?:number) => {
  const url = userId
    ? `/user/card/${cardId}?userId=${userId}`
    : `/user/card/${cardId}`;
  return axiosInstance.put(
    url,
    cardData
    ,
  );
};
//get payment card list
const getPaymentCardList = async (childAccountId,userId?:number) => {
 const queryParams= userId ?  { childAccountId ,userId} :  { childAccountId };
  const response = await axiosInstance.get("/user/customer/paymentprofile", {
    params: queryParams
  });
  return response.data;
};
//get payment card list
const getCreditCardBillingAddressByID = async (cardId: number, id?: number) => {
  const url = id
    ? `/user/customer/paymentbilling/${cardId}?id=${id}`
    : `/user/customer/paymentbilling/${cardId}`;
  const response = await axiosInstance.get(url);
  return response.data;
};
//delete credit card
const deleteCreditCardByID = async (cardId: number,userId?:number) => {
  const url = userId
  ? `/user/card/${cardId}?userId=${userId}`
  : `/user/card/${cardId}`;
  return axiosInstance.delete(url);
};

const PaymentService = {
  saveCard,
  updateCard,
  getPaymentCardList,
  getCreditCardBillingAddressByID,
  deleteCreditCardByID,
};
export default PaymentService;
