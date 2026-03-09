import axiosInstance from "./interceptors/axios";

const getListings = async (filters: {}) => {
  const response = await axiosInstance.get("/listing", { params: filters });

  return response.data.data;
}

const ListingService = {
  getListings
}

export default ListingService;