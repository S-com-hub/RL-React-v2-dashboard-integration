import { TitleCompanyModel } from "../admin/models/TitleCompany";
import { FormLinkedAccount } from "../admin/pages/ManageUsers/UserProfile/UserSchema";
import { ChangePasswordModel } from "../client/model/ChangePassword";
import { InventoryPickupModel } from "../client/model/InventoryPickup";
import { FilterModel } from "../shared/model/FilterModel";
import { PaginationModel } from "../shared/model/Pagination";
import { UserProfileModel } from "../shared/model/UserProfile";
import axiosInstance from "./interceptors/axios";

// update customer
const update = async (data: UserProfileModel, userId: number) => {
  const {
    first_name,
    last_name,
    photo_filename,
    logo_filename,
    username,
    email,
    phone,
    address,
    city,
    state,
    zip_code,
    markets,
    brokerage_name,
    brokerage_city,
    brokerage_state,
    brokerage_id,
    password_hash,
    mls_login,
    mls_password,
    brokerage,
    website_url,
    license_number
  } = data;
  return axiosInstance.put(
    `/auth/customer/update`,
    {
      first_name,
      last_name,
      photo_filename,
      logo_filename,
      username,
      email,
      phone,
      address,
      city,
      state,
      zip_code,
      markets,
      brokerage_name,
      brokerage_city,
      brokerage_state,
      brokerage_id,
      password_hash,
      mls_login,
      mls_password,
      brokerage,
      website_url,
      license_number
    },
    {
      params: {
        userId,
      },
    }
  );
};
// user inventory pickup address
const setInventoryPickup = async (data: InventoryPickupModel) => {
  const {
    property_address,
    unit,
    city,
    state,
    customer_id,
    zip_code,
    direction_description,
    lat,
    lng,
    date,
    sign_qty,
    lockbox_qty,
    rider_qty,
    other,
    instructions,
    access_time
  } = data;
  const response = axiosInstance.post("user/inventory/pickup", {
    property_address,
    unit,
    city,
    state,
    customer_id,
    zip_code,
    direction_description,
    lat,
    lng,
    date,
    sign_qty,
    lockbox_qty,
    rider_qty,
    other,
    instructions,
    access_time
  });
  return response
};

// update password
const updatePassword = async (data: ChangePasswordModel) => {
  const { old_password, new_password, user_name } = data;
  return axiosInstance.post(`/auth/update-password`, {
    old_password,
    new_password,
    user_name,
  });
};
// get linked accounts
const getLinkedAccountList = async () => {
  const response = await axiosInstance.get("/user/customer/linkaccount/");
  return response.data;
};
// get linked sub accounts
const getLinkedSubAccountList = async (id: number) => {
  const response = await axiosInstance.get(`/user/customer/linkaccount/subaccount/${id}`);
  return response.data.data;
};
// add linked accounts
const addLinkedAccount = async (data: FormLinkedAccount, parentId) => {
  const { access_cc } = data;
  return axiosInstance.post(
    `/user/customer/linkaccount?parentId=${data.customerId}&customerId=${parentId}`,
    {
      credit_card: access_cc,

    }
  );
};
// add linked accounts
const removeLinkedAccount = async (customerId: number, parentId: number) => {
  return axiosInstance.delete(
    `/user/customer/linkaccount?parentId=${parentId}&customerId=${customerId}`
  );
};

// get user List
const getUserList = async (data: FilterModel) => {
  const { page, limit } = data.paginationDetails;
  // console.log(userToken);
  const response = await axiosInstance.get("/user/customer", {
    params: { page, limit, name: data.searchParams, ...data.filterObj },
  });
  const userList: any[] = response.data.data.list;
  const paginationDetails: PaginationModel = response.data.data._meta;
  const res_data = {
    userList,
    paginationDetails,
  };
  return res_data;
};

//get user by id
const getUserById = async (id: number) => {
  const response = await axiosInstance.get(`/user/customer/${id}`);

  return response.data;
};
//get user by
const getUserByToken = async () => {
  const response = await axiosInstance.get(`/user/customer/token-user`);

  return response.data;
};

//admin create customer
const createCustomerByAdmin = async (data: UserProfileModel) => {
  const {
    first_name,
    last_name,
    username,
    photo_filename,
    logo_filename,
    email,
    phone,
    address,
    city,
    state,
    zip_code,
    markets,
    intent,
    type,
    brokerage_name,
    brokerage_id,
    password_hash,
    brokerage,
    is_invoice_customer
  } = data;
  return axiosInstance.post(`/user/customer`, {
    first_name,
    last_name,
    username,
    photo_filename,
    logo_filename,
    email,
    phone,
    address,
    city,
    state,
    zip_code,
    markets,
    email_intent: intent,
    email_type: type,
    brokerage_name,
    brokerage_id,
    password_hash,
    brokerage,
    is_invoice_customer,
  });
};

// update user by admin
const updateCustomerByAdmin = async (
  data: UserProfileModel,
  userId: number
) => {
  const {
    first_name,
    last_name,
    photo_filename,
    logo_filename,
    username,
    email,
    phone,
    address,
    city,
    state,
    zip_code,
    markets,
    intent,
    type,
    brokerage_id,
    password_hash,
    brokerage,
    customer_email_id,
    email_contact_id,
    contact_id,
    is_deleted,
    is_invoice_customer
  } = data;
  return axiosInstance.put(
    `/user/customer/${userId}`,
    {
      first_name,
      last_name,
      photo_filename,
      logo_filename,
      username,
      email,
      phone,
      address,
      city,
      state,
      zip_code,
      markets,
      email_intent: intent,
      email_type: type,
      brokerage_id,
      password_hash,
      brokerage,
      customer_email_id,
      email_contact_id,
      contact_id,
      is_deleted,
      is_invoice_customer
      
    },
    {
      params: {
        userId,
      },
    }
  );
};

//get linked accounts by id
const getCustomerLinkedAccountById = async (id: number) => {
  const response = await axiosInstance.get(`/user/customer/linkaccount/${id}`);
  return response.data;
};

//  get title_company list
const getTitleCompaniesList = async (data: FilterModel) => {
  const { page, limit } = data.paginationDetails;
  const response = await axiosInstance.get("/user/title-company", {
    params: { page, limit, name: data.searchParams, ...data.filterObj },
  });
  const titleCompanyList: any[] = response.data.data.list;
  const paginationDetails: PaginationModel = response.data.data._meta;
  const res_data = {
    titleCompanyList,
    paginationDetails,
  };
  return res_data;
};

// get title_company details by id
const getTitleCompanyById = async (titleCompanyId: string) => {
  const response = await axiosInstance.get(
    `/user/title-company/${titleCompanyId}`
  );
  // const { } = response.data.data;

  // let title_company: TitleCompanyModel = {};
  return response.data;
};

// create title_company
const addTitleCompany = async (data: TitleCompanyModel) => {
  const {
    address,
    name,
    first_name,
    last_name,
    phone,
    brokerageAddress,
    city,
    state,
    email,
    zip_code,
    type,
    intent,
    icon,
    market_id,
  } = data;

  return axiosInstance.post("/user/title-company", {
    first_name,
    last_name,
    name,
    phone,
    address,
    city,
    state,
    email,
    zipcode: zip_code,
    intent,
    type,
    icon,
    market_id: +market_id,
  });
};

// edit title_company
const editTitleCompany = async (data: TitleCompanyModel, id: string) => {

  const {name,
    first_name,
    last_name,
    phone,
    address,
    city,
    state,
    email,
    zip_code,
    type,
    intent,
    icon,
    market_id,
  } = data;

  return axiosInstance.put(`/user/title-company/${id}`, {
    name: name,
    first_name,
    last_name,
    phone,
    address,
    city,
    state,
    email,
    zipcode: zip_code,
    type,
    intent,
    icon,
    market_id,
  });
};

// delete title_company
const deleteTitleCompany = async (titleCompanyId: string) => {
  return axiosInstance.delete(`/user/title-company/${titleCompanyId}`, {});
};
// delete customer by admin
const deleteCustomerByAdmin = async (customerId: string) => {
  return axiosInstance.delete(`/user/customer/${customerId}`, {});
};

const addCustomerMarketingAlt = async (data) => {
  return axiosInstance.post('/user/customer/marketing-alt', data);
}

const updateCustomerMarketingAlt = async (id, data) => {
  return axiosInstance.put(`/user/customer/marketing-alt/${id}`, data);
}

const deleteCustomerMarketingAlt = async (id) => {
  return axiosInstance.delete(`/user/customer/marketing-alt/${id}`);
}

const UserService = {
  update,
  setInventoryPickup,
  getLinkedAccountList,
  getLinkedSubAccountList,
  addLinkedAccount,
  removeLinkedAccount,
  updatePassword,
  getUserList,
  getUserById,
  getUserByToken,
  createCustomerByAdmin,
  updateCustomerByAdmin,
  getCustomerLinkedAccountById,
  getTitleCompaniesList,
  getTitleCompanyById,
  addTitleCompany,
  editTitleCompany,
  deleteTitleCompany,
  deleteCustomerByAdmin,
  addCustomerMarketingAlt,
  updateCustomerMarketingAlt,
  deleteCustomerMarketingAlt
};
export default UserService;
