import { BrokerageModel } from "../shared/model/Brokerage";
import axiosInstance from "./interceptors/axios";
import { FilterModel } from "../shared/model/FilterModel";
import { PaginationModel } from "../shared/model/Pagination";

// get brokerage list
const getBrokerageList = async (data: FilterModel) => {
  const { page, limit } = data.paginationDetails;
  const response = await axiosInstance.get("/user/brokerage", {
    params: { page, limit, name: data.searchParams, ...data.filterObj },
  });
  const brokerageList: any[] = response.data.data.list;
  const paginationDetails: PaginationModel = response.data.data._meta;
  const res_data = {
    brokerageList,
    paginationDetails,
  };
  return res_data;
};

// create brokerage
const addBrokerage = async (data: BrokerageModel) => {
  const { first_name, last_name, name, address, state, city, intent, type, market_id, phone, email, zip_code, markets, icon } =
    data;

  return axiosInstance.post("/user/brokerage", {
    name,
    first_name,
    last_name,
    address,
    state,
    city,
    market_id:+market_id,
    phone,
    email,
    zipcode: zip_code,
    icon,
    type:type,
    intent:intent,
  });
};
// get brokerage details by id
const getBrokerageById = async (brokerageId: string) => {
  const response = await axiosInstance.get(`/user/brokerage/${brokerageId}`);
  return response.data.data;
};

// get agent list for brokerage
const getBrokerageAgentList = async (brokerageId: number) => {
  const response = await axiosInstance.get(
    `/user/brokerage/customer-list/${brokerageId}`
  );

  return response.data.data;
};
// delete brokerage
const deleteBrokerage = async (brokerageId: string) => {
  return axiosInstance.delete(`/user/brokerage/${brokerageId}`, {});
};
// update brokerage
const updateBrokerage = async (data: BrokerageModel, brokerageId: string) => {
  const {
    name,
    first_name,
    last_name,
    state,
    city,
    intent,
    type,
    market_id,
    phone,
    email,
    zip_code,
    address,
    icon,
    email_contact_id,
    customer_email_id,
    contact_id
  } = data;

  return axiosInstance.put(`/user/brokerage/${brokerageId}`, {
    name,
    first_name,
    last_name,
    state,
    city,
    market_id:+market_id,
    phone,
    email,
    zip_code,
    address,
    icon,
    type:type,
    intent:intent,
    email_contact_id,
    brokerage_email_id:customer_email_id,
    contact_id:contact_id
  });
};

const BrokerageService = {
  getBrokerageList,
  addBrokerage,
  getBrokerageById,
  getBrokerageAgentList,
  deleteBrokerage,
  updateBrokerage,
};
export default BrokerageService;
