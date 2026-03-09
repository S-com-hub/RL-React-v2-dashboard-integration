import axiosInstance from "./interceptors/axios";
import { getLocalAccessToken } from "./token.service";
import { PaginationModel } from "../shared/model/Pagination";
import { FilterModel } from "../shared/model/FilterModel";
import { OtherContactModel } from "../shared/model/OtherContact";

// get adminList
const getOtherContactList = async (data: FilterModel) => {
  const { page, limit } = data.paginationDetails;
  const response = await axiosInstance.get("/contact", {
    params: {
      page,
      limit,
      userId: data.filterObj.userId,
      brokerageId: data.filterObj.brokerageId,
      titleCompanyId: data.filterObj.titleCompanyId,
      status: data.filterParams,
    },
  });

  const otherContactList: any[] = response.data.data.list;
  const paginationDetails: PaginationModel = response.data.data._meta;
  const res_data = {
    otherContactList,
    paginationDetails,
  };
  return res_data;
};
// admin add
const addOtherContact = async (data: OtherContactModel) => {
  const userToken = getLocalAccessToken();
  const AuthStr = "Bearer " + userToken;
  const {
    firstNameOtherContact,
    lastNameOtherContact,
    mobileOtherContact,
    emailOtherContact,
    email_intent,
    email_type,
    customer_id,
    brokerage_id,
    title_company_id,
  } = data;

  const response = await axiosInstance.post(
    "/contact/",
    {
      first_name: firstNameOtherContact,
      last_name: lastNameOtherContact,
      email: emailOtherContact,
      email_intent,
      phone_number: mobileOtherContact,
      email_type: email_type,
      customer_id: customer_id,
      brokerage_id: brokerage_id,
      title_company_id: title_company_id,
      // phone_type:primary,
      // comapny_name:personal,
    },
    {
      headers: { Authorization: AuthStr },
    }
  );
  return response;
};
// admin by Id
const getOtherContactById = async (adminId: number) => {
  const response = await axiosInstance.get(`/admin/${adminId}`);
  return response.data.data;
};

const deleteOtherContact = async (contactId) => {
  return axiosInstance.delete(`/contact/${contactId}`);
};

const setOtherContactPrimary = async (
  customer_id: number,
  contact_id: number
) => {
  return axiosInstance.patch(`/contact/set-primary`, {
    customer_id,
    contact_id,
  });
};
//

// admin update
const updateOtherContact = async (
  data: OtherContactModel,
  contactIdOtherContact: number,
  emailContactIdOtherContact: number,
  cutomerEmailIdOtherContact: number
) => {
  const userToken = getLocalAccessToken();
  const AuthStr = "Bearer " + userToken;
  const {
    firstNameOtherContact,
    lastNameOtherContact,
    mobileOtherContact,
    emailOtherContact,
    email_intent,
    email_type,
  } = data;
  return axiosInstance.put(
    `/contact/${contactIdOtherContact}`,
    {
      first_name: firstNameOtherContact,
      last_name: lastNameOtherContact,
      email: emailOtherContact,
      phone_number: mobileOtherContact,
      email_type: email_type,
      email_intent: email_intent,
      customer_email_id: cutomerEmailIdOtherContact,
      // phone_type:"primary",
      // comapny_name:"personal",
      email_contact_id: emailContactIdOtherContact,
      contact_id: contactIdOtherContact,
    },
    {
      headers: { Authorization: AuthStr },
    }
  );
};
const OtherContactService = {
  deleteOtherContact,
  getOtherContactList,
  addOtherContact,
  getOtherContactById,
  updateOtherContact,
  setOtherContactPrimary,
};
export default OtherContactService;
