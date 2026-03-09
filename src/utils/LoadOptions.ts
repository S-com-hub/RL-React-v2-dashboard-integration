import { FilterModel } from "../shared/model/FilterModel";
import { PaginationModel } from "../shared/model/Pagination";
import { transformLinkedAccountDropdoownOption, transformNameAndIdToOption, transformNameAndIdToOptionWithEmail, transformProductNameAndIdToOption } from "./DropdownOptions";
import AdminService from "../api/admin.service";
import ProductService from "../api/product.service";
import MarketService from "../api/market.service";
import UserService from "../api/user.service";
import BrokerageService from "../api/brokerage.service";
import { getTodaysDate } from "./DateFormat";

export const adminloadOptions = async (
  search: any,
  loadedOptions: unknown[],
  { page }
) => {
  const paginationDetails: PaginationModel = {
    page: page,
    limit: 10,
  };
  const filterModel: FilterModel = {
    paginationDetails: paginationDetails,
    searchParams: search,
  };
  const response = await AdminService.getAdminList(filterModel);
  const adminChunk = response.adminList;
  const totalPages = response.paginationDetails.totalPages;
  const adminChunkOptions = transformNameAndIdToOption(adminChunk);
  let more: boolean = true;
  if (totalPages > page - 1) {
    more = true;
  } else {
    more = false;
  }
  return {
    options: adminChunkOptions,
    hasMore: more,
    additional: {
      page: page + 1,
    },
  };
};

export const agentloadOptions = async (
  search: any,
  loadedOptions: unknown[],
  { page }
) => {
  const paginationDetails: PaginationModel = {
    page: page,
    limit: 10,
  };
  const filterModel: FilterModel = {
    paginationDetails: paginationDetails,
    searchParams: search,
  };
  const response = await UserService.getUserList(filterModel);
  const agentChunk = response.userList;
  const totalPages = response.paginationDetails.totalPages;
  const userChunkOptions = transformLinkedAccountDropdoownOption(agentChunk);
  let more: boolean = true;
  if (totalPages > page - 1) {
    more = true;
  } else {
    more = false;
  }
  return {
    options: userChunkOptions,
    hasMore: more,
    additional: {
      page: page + 1,
    },
  };
};
export const brokerageloadOptions = async (
  search: any,
  loadedOptions: unknown[],
  { page }
) => {
  const paginationDetails: PaginationModel = {
    page: page,
    limit: 10,
  };
  const filterModel: FilterModel = {
    paginationDetails: paginationDetails,
    searchParams: search,
  };
  const response = await BrokerageService.getBrokerageList(filterModel);
  const brokerageChunk = response.brokerageList;
  const totalPages = response.paginationDetails.totalPages;
  const brokerageChunkOptions = transformNameAndIdToOption(brokerageChunk);
  let more: boolean = true;
  if (totalPages > page - 1) {
    more = true;
  } else {
    more = false;
  }
  return {
    options: brokerageChunkOptions,
    hasMore: more,
    additional: {
      page: page + 1,
    },
  };
};
export const brokerageloadOptionsWithOther = async (
  search: any,
  loadedOptions: unknown[],
  { page }
) => {
  const paginationDetails: PaginationModel = {
    page: page,
    limit: 10,
  };
  const filterModel: FilterModel = {
    paginationDetails: paginationDetails,
    searchParams: search,
  };

  const response = await BrokerageService.getBrokerageList(filterModel);
  const brokerageChunk = response.brokerageList;
  const totalPages = response.paginationDetails.totalPages;
  const brokerageChunkOptions = transformNameAndIdToOption(brokerageChunk);

  let more: boolean = true;
  if (totalPages > page - 1) {
    if (page == 1) {
      brokerageChunkOptions.unshift({ value: "other", label: "Other", data: null });
    }
    more = true;
  } else {
    more = false;
  }
  return {
    options: brokerageChunkOptions,
    hasMore: more,
    additional: {
      page: page + 1,
    },
  };
};
export const brokerageloadOptionsWithAddNew = async (
  search: any,
  loadedOptions: unknown[],
  { page }
) => {
  const paginationDetails: PaginationModel = {
    page: page,
    limit: 10,
  };
  const filterModel: FilterModel = {
    paginationDetails: paginationDetails,
    searchParams: search,
  };

  const response = await BrokerageService.getBrokerageList(filterModel);
  const brokerageChunk = response.brokerageList;
  const totalPages = response.paginationDetails.totalPages;
  const brokerageChunkOptions = transformNameAndIdToOption(brokerageChunk);

  let more: boolean = true;
  if (totalPages > page - 1) {
    if (page == 1) {
      brokerageChunkOptions.unshift({ value: "other", label: "Add New", data: null });
    }
    more = true;
  } else {
    more = false;
  }
  return {
    options: brokerageChunkOptions,
    hasMore: more,
    additional: {
      page: page + 1,
    },
  };
};
export const titleCompanyloadOptions = async (
  search: any,
  loadedOptions: unknown[],
  { page }
) => {
  const paginationDetails: PaginationModel = {
    page: page,
    limit: 10,
  };
  const filterModel: FilterModel = {
    paginationDetails: paginationDetails,
    searchParams: search,
  };
  const response = await UserService.getTitleCompaniesList(filterModel);
  const titleCompanyChunk = response.titleCompanyList;
  const totalPages = response.paginationDetails.totalPages;
  const titleCompanyChunkOptions = transformNameAndIdToOption(titleCompanyChunk);
  let more: boolean = true;
  if (totalPages > page - 1) {
    more = true;
  } else {
    more = false;
  }
  return {
    options: titleCompanyChunkOptions,
    hasMore: more,
    additional: {
      page: page + 1,
    },
  };
};

export const productloadOptions = async (
  search: any,
  loadedOptions: unknown[],
  { page }
) => {
  const paginationDetails: PaginationModel = {
    page: page,
    limit: 10,
  };
  const filterModel: FilterModel = {
    paginationDetails: paginationDetails,
    searchParams: search,
  };
  const response = await ProductService.getProductList(filterModel);
  const productChunk = response.productsList;
  const totalPages = response.paginationDetails.totalPages;
  const productChunkOptions = transformProductNameAndIdToOption(productChunk);
  let more: boolean = true;
  if (totalPages > page - 1) {
    more = true;
  } else {
    more = false;
  }
  return {
    options: productChunkOptions,
    hasMore: more,
    additional: {
      page: page + 1,
    },
  };
};


export const marketloadOptions = async (
  search: any,
  loadedOptions: unknown[],
  { page }
) => {
  const paginationDetails: PaginationModel = {
    page: page,
    limit: 10,
  };
  const filterModel: FilterModel = {
    paginationDetails: paginationDetails,
    searchParams: search,
  };
  const response = await MarketService.getMarketList();
  const marketChunk = response.marketsList;
  const totalPages = response.paginationDetails.totalPages;
  const marketChunkOptions = transformNameAndIdToOption(marketChunk);
  let more: boolean = true;
  if (totalPages > page - 1) {
    more = true;
  } else {
    more = false;
  }
  return {
    options: marketChunkOptions,
    hasMore: more,
    additional: {
      page: page + 1,
    },
  };
};
export const getFutureYears = () => {
  let todayDate = getTodaysDate()
  let currentYear = todayDate.slice(0, 4);
  let optionsAmount = 8;
  const result = [];

  for (let i = 0; i < optionsAmount; i++) {
    const year = parseInt(currentYear) + i;
    const value = (year % 100).toString();
    const label = year.toString();
    result.push({ value, label });
  }


  return result
}


