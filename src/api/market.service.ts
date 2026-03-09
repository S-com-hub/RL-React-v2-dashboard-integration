
import { FilterModel } from "../shared/model/FilterModel";
import { PaginationModel } from "../shared/model/Pagination";
import axiosInstance from "./interceptors/axios";
import { getLocalAccessToken } from "./token.service";


const marketValidity = async (zip_code: number,address?:string,state?:string,city?:string) => {
   let params:any = {
    zip_code:zip_code,
    address:address,
    city:city,
    state:state
  }
  const response = await axiosInstance.get(
    `/product/zipcode-price/${zip_code}`,{params});

  return response.data.data;
};

// get markets
const getMarketList = async () => {
  const response = await axiosInstance.get("/product/markets");
  return response.data.data;
};
const createMarketListFromCSV = async (data: any, paramsData: any) => {
  const { market, zipcode, price } = data;
  return axiosInstance.post(
    `/product/zipcode?brokerageId=${paramsData.brokerageId}&customerId=${paramsData.agentId}`,
    {
      zip_codes: data
    }
  );
};

// get zipcode list 
const getZipCodeList = async (data: any) => {
  const { page, limit } = data.paginationDetails;
  let response;
  response = await axiosInstance.get(`/product/zipcode`, {
    params: { page, limit, market: data.filterObj.market, brokerageId: data.filterObj.brokerageId, customerId: data.filterObj.customerId, search: data.filterObj.search },
  });

  const zipCodeList: any[] = response.data.data.list;
  const paginationDetails: PaginationModel = response.data.data._meta;
  const res_data = {
    zipCodeList,
    paginationDetails,
  };
  return res_data;
};

const updateZipCode = async (id: number, data: any) => {
  return axiosInstance.put(
    `/product/zipcode/${id}`, {
      price:+data.price,
      customerId: data.customerId,
      brokerageId: data.brokerageId,
    }
  );
};
const deleteZipCode = async (id: number) => {
  return axiosInstance.delete(
    `/product/zipcode/${id}`
  );
};

const MarketService = {
  deleteZipCode,
  getMarketList,
  marketValidity,
  createMarketListFromCSV,
  getZipCodeList,
  updateZipCode,
};
export default MarketService;
