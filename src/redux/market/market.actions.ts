// store
import { AppThunk } from "../store";
import { CHECK_MARKET, CREATE_MARKET_LIST_FROM_CSV, DELETE_ZIP_CODE, GET_MARKET_LIST, GET_ZIP_CODE_LIST, SET_MARKET, UPDATE_ZIP_CODE } from "./market.types";
// services
import MarketService from "../../api/market.service";
// modal and toaster
import { toast } from "react-toastify";
import { FilterModel } from "../../shared/model/FilterModel";
import { toTitleCase } from "../../utils/TitleCase";

//get market list
export const getMarketList =
  (): AppThunk =>
    async (dispatch) => {
      return MarketService.getMarketList().then(
        (response) => {
          dispatch({
            type: GET_MARKET_LIST,
            payload: { marketList: response },
          });
          // toast.success(toTitleCase("Market List Fetched Successfully ...!"));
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

// market availability
export const checkMarketValidity =
  (zip_code: number): AppThunk =>
    async (dispatch) => {
      return MarketService.marketValidity(zip_code).then(
        (response) => {
          dispatch({
            type: CHECK_MARKET,
            payload: { distantCharge: response?.data?.price_modifier },
          });
          // toast.success(toTitleCase("Market Checking ...!"));
          return Promise.resolve();
        },
        (error) => {
          const message =
            (error.response &&
              error.response.data &&
              error.response.data.message) ||
            error.message ||
            error.toString();
          dispatch({
            type: SET_MARKET,
          });

          toast.warning("Sorry we aren't Available " + message, { autoClose: false });
        }
      );
    };

// create market from csv
export const createMarketListFromCSV =
  (data: any, paramsData: any): AppThunk =>
    async (dispatch) => {
      return MarketService.createMarketListFromCSV(data, paramsData).then(
        (response) => {
          dispatch({
            type: CREATE_MARKET_LIST_FROM_CSV,
          });
          toast.success(toTitleCase("Markets have been successfully added...!"));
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

//get market list
export const getZipCodeList =
  (data: FilterModel): AppThunk =>
    async (dispatch) => {
      return MarketService.getZipCodeList(data).then(
        (response) => {
          dispatch({
            type: GET_ZIP_CODE_LIST,
            payload: { zipCodeList: response },
          });
          // toast.success(toTitleCase("Market List Fetched Successfully ...!"));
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
//update market data
export const updateZipCode =
  (id: number, data: any): AppThunk =>
    async (dispatch) => {
      return MarketService.updateZipCode(id, data).then(
        (response) => {
          dispatch({
            type: UPDATE_ZIP_CODE,
          });
          // toast.success(toTitleCase("Market List Fetched Successfully ...!"));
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
export const deleteZipCode =
  (id: number): AppThunk =>
    async (dispatch) => {
      return MarketService.deleteZipCode(id,).then(
        (response) => {
          dispatch({
            type: DELETE_ZIP_CODE,
          });
          toast.success(toTitleCase("Distance charge successfully  deleted ...!"));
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