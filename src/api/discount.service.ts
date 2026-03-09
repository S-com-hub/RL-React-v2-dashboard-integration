import { DiscountCodeModel } from "../admin/models/DiscountCode";
import { FilterModel } from "../shared/model/FilterModel";
import { PaginationModel } from "../shared/model/Pagination";
import { discountFormat } from "../utils/DiscountFormat";
import axiosInstance from "./interceptors/axios";
import { getLocalAccessToken } from "./token.service";

// get discount_codes_list
const getDiscountCodesList = async (data: FilterModel) => {
  const { page, limit } = data.paginationDetails;
  const response = await axiosInstance.get("/discountcode", {
    params: { page, limit, code: data.searchParams, filter: data.filterObj },
  });
  const discountCodeList: any[] = response.data.data.list;
  const paginationDetails: PaginationModel = response.data.data._meta;
  const qty = response.data.data.qty;
  const listing: any[] = response.data.data.listing;
  const res_data = {
    discountCodeList,
    listing,
    paginationDetails,
    qty,
  };
  return res_data;
};

const getListingListByCode = async (ids: number[], data: FilterModel) => {
  const { page, limit } = data.paginationDetails;

  const response = await axiosInstance.get(`/discountcode/listing`, {
    params: {
      ids,
      page,
      limit,
      search: data.searchParams,
      filter: data.filterObj,
    },
  });

  const listings = response?.data?.data?.listing;
  const paginationDetails: PaginationModel = response[0]?.data?.data?._meta;
  const res_data = {
    listing: listings,
    paginationDetails,
  };

  return res_data;
};

// get discount_code dets by id
const getDiscountCodeById = async (discountCodeId: number) => {
  const response = await axiosInstance.get(`/discountcode/${discountCodeId}`);
  const formattedList = await discountFormat(response.data.data);
  return formattedList;
};

const getProductVariantsByPackageAndDiscountId = async (
  discountCodeId: number,
  packageId: number
) => {
  const response = await axiosInstance.get(`/discountcode/${discountCodeId}`);
  const formattedList = await discountFormat(response.data.data);
  return formattedList.package_product_variant_list.filter(
    (v) => v.plan_id === packageId
  );
};

// create discount_code
const addDiscountCode = async (data: DiscountCodeModel) => {
  const {
    code,
    expire_time,
    recurrent,
    customer_id,
    brokerage_id,
    title_company_id,
    amount,
    products,
    packageProduct,
    market_id,
    is_common,
    has_invoice_discount,
    invoice_discount_amount,
  } = data;

  return axiosInstance.post("/discountcode", {
    code,
    expire_time,
    is_common,
    recurrent,
    customer_id,
    brokerage_id,
    title_company_id,
    amount,
    products,
    packageProduct,
    market_id,
    has_invoice_discount,
    invoice_discount_amount
  });
};

// edit discount_code
const editDiscountCode = async (
  data: DiscountCodeModel,
  discountCodeId: number
) => {
  const {
    code,
    expire_time,
    recurrent,
    customer_id,
    brokerage_id,
    title_company_id,
    amount,
    products,
    packageProduct,
    is_common,
    market_id,
    has_invoice_discount,
    invoice_discount_amount
  } = data;
  return axiosInstance.put(`/discountcode/${discountCodeId}`, {
    code,
    expire_time,
    recurrent,
    customer_id,
    brokerage_id,
    title_company_id,
    amount,
    products,
    packageProduct,
    is_common,
    market_id,
    has_invoice_discount,
    invoice_discount_amount
  });
};

// delete discount_code
const deleteDiscountCode = async (discountCodeId: number) => {
  return axiosInstance.delete(`/discountcode/${discountCodeId}`);
};

const discountCodeValidity = async (data: FilterModel) => {
  const response = await axiosInstance.get(
    `/discountcode/validate/${data.filterObj.discount_code}?zipcode=${data.filterObj.zipcode}`
  );

  return response.data.data;
};

const getPackageServiceByDiscountId = async (data: FilterModel, discountCodeId: number) => {
  const { page, limit } = data.paginationDetails;
  const response = await axiosInstance.get(`/discountcode/package/${discountCodeId}`, {
    params: { page, limit, search: data.searchParams, ...data.filterObj },
  });
  const discountCodeList: any[] = response.data.data.list;
  const paginationDetails: PaginationModel = response.data.data._meta;
  const res_data = {
    discountCodeList,
    paginationDetails,
  };
  return res_data;
}

const getServicesByDiscountId = async (data: FilterModel, discountCodeId: number) => {
  const { page, limit } = data.paginationDetails;
  const response = await axiosInstance.get(`/discountcode/product/${discountCodeId}`, {
    params: { page, limit, search: data.searchParams, ...data.filterObj },
  });
  const discountCodeList: any[] = response.data.data.list;
  const paginationDetails: PaginationModel = response.data.data._meta;
  const res_data = {
    discountCodeList,
    paginationDetails,
  };
  return res_data;
}


const DiscountCodeService = {
  discountCodeValidity,
  getListingListByCode,
  getDiscountCodesList,
  getDiscountCodeById,
  getServicesByDiscountId,
  addDiscountCode,
  editDiscountCode,
  deleteDiscountCode,
  getProductVariantsByPackageAndDiscountId,
  getPackageServiceByDiscountId,

};
export default DiscountCodeService;
