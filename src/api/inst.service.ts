import { useSelector } from "react-redux";
import { MissingInventoryList } from "../redux/inst/missing-inventory";
import { PaginationModel } from "../shared/model/Pagination";
import { inventoryLockboxFormat, inventoryRentalRiderFormat, inventoryRiderFormat, inventorySignFormat } from "../utils/InventoryFormat";

import { RootState } from "../../src/redux/store";
import axiosInstance from "./interceptors/axios";

// get sign list
const getSignList = async (zip_code) => {

  const response = await axiosInstance.get("/installation/sign-type", {
    params: {
      page: 1,
      limit: 100,
      zip_code
    },
  });
  const signList = await inventorySignFormat(response.data.data);
  // const paginationDetails: PaginationModel = response.data.data.customer?._meta;

  const res_data = {
    signList,
  };

  return res_data;
};

// get rider list
const getRiderList = async (zip_code) => {

  const response = await axiosInstance.get("/installation/rider-type", {
    params: { page: 1, limit: 1000,zip_code },
  });
  const riderList = await inventoryRiderFormat(response.data.data);
  // const paginationDetails: PaginationModel = response.data.data.customer?._meta;
  const res_data = {
    riderList,
  };

  return res_data;
};
const getRentalRiderList = async (marketId: number) => {

  const response = await axiosInstance.get("/installation/rental-rider-type", {
    params: { page: 1, limit: 1000, market_id: marketId },
  });
  const rentalRiderList = await inventoryRentalRiderFormat(response.data.data.list);
  const paginationDetails: PaginationModel = response.data.data._meta;

  const res_data = {
    rentalRiderList,
    paginationDetails,
  };

  return res_data;
};

// get lockbox list
const getLockboxList = async (zip_code) => {

  const response = await axiosInstance.get("/installation/lockbox", {
    params: { page: 1, limit: 100,zip_code },
  });
  const lockboxList = await inventoryLockboxFormat(response.data.data);
  // const paginationDetails: PaginationModel = response.data.data.customer?._meta;
  const res_data = {
    lockboxList,
  };

  return res_data;
};

const getMissingInventoryList = async () => {
  return new MissingInventoryList();
}

// create announcement

const InstService = {
  getSignList,
  getRiderList,
  getLockboxList,
  getRentalRiderList,
  getMissingInventoryList
};
export default InstService;
