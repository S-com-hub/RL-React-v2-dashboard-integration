import warning from "antd/es/_util/warning";
import { CheckoutModel } from "../client/model/Checkout";
import { PropertyDetailModel } from "../client/model/PropertyDetail";
import { FilterModel } from "../shared/model/FilterModel";
import { PaginationModel } from "../shared/model/Pagination";
import axiosInstance from "./interceptors/axios";
import { getLocalAccessToken } from "./token.service";

const getUserOrderList = async (data: FilterModel) => {
  const { page, limit } = data.paginationDetails;
  const response = await axiosInstance.get("/order", {
    params: { page, limit, name: data.searchParams, status: data.filterParams, relations: data.relations },
  });
  const orderList: any[] = response.data.data.list;
  const paginationDetails: PaginationModel = response.data.data._meta;
  const res_data = {
    orderList,
    paginationDetails,
  };
  return res_data;
};

const getUserAppointmentsList = async (data: FilterModel) => {
  const { page, limit } = data.paginationDetails;
  const response = await axiosInstance.get("/order/appointments", {
    params: { page, limit, name: data.searchParams, status: data.filterParams, relations: data.relations },
  });
  const orderList: any[] = response.data.data.list;
  const paginationDetails: PaginationModel = response.data.data._meta;
  const res_data = {
    orderList,
    paginationDetails,
  };
  return res_data;
};

const getUserOrderListByCustomerId = async (data: FilterModel, id: number) => {
  const { page, limit } = data.paginationDetails;
  const response = await axiosInstance.get(`/order/admin/${id}`, {
    params: { page, limit, status: data.filterParams },
  });
  const orderList: any[] = response.data.data.list;
  const paginationDetails: PaginationModel = response.data.data._meta;
  const res_data = {
    orderList,
    paginationDetails,
  };
  return res_data;
};

// PROPERTY
// add propertydetails
const addPropertyDetail = async (data: PropertyDetailModel) => {
  const {
    mls_entry_option,
    mls_username,
    mls_password,
    mls_other_agent_username,
    mls_other_agent_password,
    mls_type,
    mls_sale_rent_option,
    mls_co_lister,
    mls_description,
    prop_on_behalf,
    prop_primary_contact_behalf,
    primary_contact_name,
    primary_contact_email,
    primary_contact_phone,
    property_address,
    unit,
    city,
    state,
    zip_code,
    direction_description,
    prop_list_price,
    prop_beds,
    prop_baths,
    access_gate_code,
    access_alarm_code,
    access_occupancy,
    access_prop_type,
    access_accessor,
    access_pets,
    access_access_date,
    access_post_sign_lock,
    access_special_instructions,
    access_access_time_choice_1,
    access_access_time_choice_2,
    appointment_confirmation,
    // access_access_time,
    // location_confirmation,
    post_install_date,
    post_install_day
  } = data;
  return axiosInstance.post("/listing", {
    mls_entry_option,
    mls_username,
    mls_password,
    mls_other_agent_username,
    mls_other_agent_password,
    mls_type,
    mls_sale_rent_option,
    mls_co_lister,
    mls_description,
    prop_on_behalf,
    prop_primary_contact_behalf,
    primary_contact_name,
    primary_contact_email,
    primary_contact_phone,
    prop_address: property_address,
    prop_unit: unit,
    prop_city: city,
    prop_state: state,
    prop_postal_code: zip_code,
    prop_list_price,
    prop_beds,
    prop_baths,
    access_gate_code,
    access_alarm_code,
    access_occupancy,
    access_prop_type,
    access_accessor,
    access_pets,
    access_access_date,
    access_post_sign_lock,
    access_special_instructions,
    access_access_time_choice_1,
    access_access_time_choice_2,
    appointment_confirmation,
    directions: direction_description,
    post_install_date,
    post_install_day
  });
};

// order checkout
const checkoutOrder = async (data: CheckoutModel) => {
  return axiosInstance.post(`/order/checkout`, data);
};


const getPhotosZip = async (imageUrls: any) => {

  const response = await axiosInstance.post("order/download", { imageUrls }, {
    responseType: 'arraybuffer'
  });

  return response;

};

const getPhotosList = async (listing_id: number) => {

  const response = await axiosInstance.get(`listing/${listing_id}/get-photos`);
  return response;

};

const getMlsReadyAndHighResolutionImages = async (
  listing_id: string,
  propertyClass: string,
  keyName: string
) => {
    const response = await axiosInstance.get(
      `listing/${listing_id}/mls-high-resolution`,
      {
        params: { propertyClass, keyName },
        responseType: 'arraybuffer',
      }
    );
    const contentType = response.headers['content-type'];
    if (contentType && contentType.includes('application/json')) {
      const text = new TextDecoder('utf-8').decode(new Uint8Array(response.data));
      const jsonResponse = JSON.parse(text);

      if (jsonResponse.message) {
        return { type: 'message', content: jsonResponse.message };
      }
    } else {
      return { type: 'binary', content: response };
    }
};


const getOrderDetails = async (listing_id: string) => {

  const response = await axiosInstance.get(`listing/${listing_id}/get-transactions`);

  return response;

};
const inventoryItemId = async (id: string) => {

  const response = await axiosInstance.get(`listing/${id}/inventory`);
  return response.data;

}


const RemoveInventory = async (id: string, data: any) => {
  return await axiosInstance.post(`listing/${id}/remove-inventory`, data);

}
const ListingUpdate = async (id: string, data: any) => {
  return await axiosInstance.patch(`listing/${id}/update-listing`, data);

}

const getAppointmentDetail = async (listing_id: string) => {

  const response = await axiosInstance.get(`listing/${listing_id}/get-appointment`);

  return response;

};


const manageScheduling =async (listing_id,data)=>{
  return await axiosInstance.post(`listing/${listing_id}/manage-sceduling`,data);
}
const checkInstalledItem =async (listing_id)=>{
  return await axiosInstance.get(`listing/${listing_id}/installed-item`);
}

const getFullyBookedDates = async () => {
  const response = await axiosInstance.get('/order/fully-booked-dates');
  return response.data.data;
}

const getAffiliateCredits = async (customerId: number) => {
  const response = await axiosInstance.get(`/order/customer/${customerId}/credits`);
  if (response.data && response.data.data) {
    return response.data.data;
  } else {
    return 0;
  }
}

const getAffiliateConfig = async () => {
  const response = await axiosInstance.get(`/affiliate/config`);
  if (response.data && response.data.data) {
    return response.data.data;
  } else {
    return 0;
  }
}

const messageSend = async (listing_id,data) => {
  const response = await axiosInstance.post(`listing/${listing_id}/message-send`, data);
  return response.data.data;
}

const updateListingFlyer = async (flyerId, data) => {
  return await axiosInstance.patch(`/order/listing-flyer/${flyerId}`, data);
}

const brandedPhotoDownload = async (fileName: string, listingId: number, params) => {
  try {

    let response = await axiosInstance.get(`listing/${listingId}/branded-photos-zip`,
      { params, responseType: 'blob' });
    // Create a Blob URL
    const blob = new Blob([response.data]);
    if (blob.size < 50) {
     return {warning:true ,msg:"Images are not available to generate pdf"}
    } 
    const link = document.createElement('a');
    const urlObject = URL.createObjectURL(blob);

    // Set up the link for downloading
    link.href = urlObject;
    link.download = fileName;

    // Append to the DOM, trigger the download, and clean up
    document.body.appendChild(link);
    link.click();
    setTimeout(() => URL.revokeObjectURL(urlObject), 1000);
    document.body.removeChild(link);
    return {success: true};
  } catch (error) {
    console.error('Error downloading zip file:', error);
    return {success: false, error: error.toString()};
  }

}

const OrderService = {
  getUserOrderList,
  getUserAppointmentsList,
  addPropertyDetail,
  getUserOrderListByCustomerId,
  checkoutOrder,
  getPhotosZip,
  inventoryItemId,
  RemoveInventory,
  getPhotosList,
  getOrderDetails,
  ListingUpdate,
  getAppointmentDetail,
  manageScheduling,
  checkInstalledItem,
  getFullyBookedDates,
  getAffiliateCredits,
  getAffiliateConfig,
  messageSend,
  getMlsReadyAndHighResolutionImages,
  updateListingFlyer,
  brandedPhotoDownload
};
export default OrderService;
