import { AdvertisementModel } from "../shared/model/Advertisement";
import { FilterModel } from "../shared/model/FilterModel";
import { PaginationModel } from "../shared/model/Pagination";
import axiosInstance  from "./interceptors/axios";

// get advertisement list
const getAdvertisementList = async (data: FilterModel) => {
  const { page, limit } = data.paginationDetails;

  const response = await axiosInstance.get("/advertisement", {
    params: { page, limit, search: data.searchParams },
  });
  const advertisementsList: any[] = response.data.data.list;
  const paginationDetails: PaginationModel = response.data.data._meta;
  const res_data = {
    advertisementsList,
    paginationDetails,
  };
  return res_data;
};

// get advertisement dets by id
const getAdvertisementById = async (advertisementId: number) => {
  let statusBoolean = false;
  const response = await axiosInstance.get(`/advertisement/${advertisementId}`);
  if (response.data.data.status == 1) {
    statusBoolean = true;
  } else {
    statusBoolean = false;
  }
  const {
    id,
    title,
    badge,
    start_date,
    end_date,
    description,
    discounted_price,
    price,
    image_url,
    // status,
  } = response.data.data;

  let advertisement: AdvertisementModel = {
    id,
    title,
    badge,
    start_date,
    end_date,
    description,
    discounted_price,
    price,
    image_url,
    // status,
    status: statusBoolean,
  };
  return advertisement;
};

// create advertisement
const addAdvertisement = async (data: AdvertisementModel) => {


  const {
    title,
    badge,
    start_date,
    end_date,
    description,
    discounted_price,
    price,
    image_url,
    status,
  } = data;

  const response = axiosInstance.post("/advertisement", {
    title,
    badge,
    start_date,
    end_date,
    description,
    discounted_price,
    price,
    image_url,
    status,
  });
  // let resObj: {
  //   advertismentData:response.data.data,
  //   status:,
  // }
  return response;
};

// edit advertisement
const editAdvertisement = async (
  data: AdvertisementModel,
  advertisementId: number
) => {
  const {
    title,
    badge,
    start_date,
    end_date,
    description,
    discounted_price,
    price,
    image_url,
    status,
  } = data;
  return axiosInstance.patch(`/advertisement/${advertisementId}`, {
    title,
    badge,
    start_date,
    end_date,
    description,
    discounted_price,
    price,
    image_url,
    status,
  });
};

// delete advertisement
const deleteAdvertisement = async (advertisementId: number) => {
  return axiosInstance.delete(`/advertisement/${advertisementId}`);
};

const AdvertisementService = {
  getAdvertisementList,
  getAdvertisementById,
  addAdvertisement,
  editAdvertisement,
  deleteAdvertisement,
};
export default AdvertisementService;
