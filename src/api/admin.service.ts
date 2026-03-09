import axiosInstance from "./interceptors/axios";
import { getLocalAccessToken } from "./token.service";
import { AdminModel } from "../admin/models/Admin";
import { PaginationModel } from "../shared/model/Pagination";
import { FilterModel } from "../shared/model/FilterModel";

// get adminList
const getAdminList = async (data: FilterModel) => {
  const { page, limit } = data.paginationDetails;
  const userToken = getLocalAccessToken();
  const AuthStr = "Bearer " + userToken;
  const response = await axiosInstance.get("/admin", {
    headers: { Authorization: AuthStr },
    params: { page, limit, name: data.searchParams, status: data.filterParams },
  });

  const adminList: any[] = response.data.data.list;
  const paginationDetails: PaginationModel = response.data.data._meta;
  const res_data = {
    adminList,
    paginationDetails,
  };
  return res_data;
};
// admin create
const createAdmin = async (data: AdminModel) => {
  const userToken = getLocalAccessToken();
  const AuthStr = "Bearer " + userToken;
  const { name, username, password_hash, email, ext, role, personal_phone } =
    data;
  return axiosInstance.post(
    "/admin/",
    {
      name,
      username,
      password_hash,
      email,
      ext,
      role,
      personal_phone,
    },
    {
      headers: { Authorization: AuthStr },
    }
  );
};
// admin by Id
const getAdminById = async (adminId: number) => {
  const response = await axiosInstance.get(`/admin/${adminId}`);
  return response.data.data;
};
// admin update
const updateAdmin = async (data: AdminModel, id: number) => {
  const {
    username,
    is_disabled,
    name,
    personal_phone,
    password_hash,
    email,
    role,
  } = data;
  return axiosInstance.put(`/admin/${id}`, {
    username,
    name,
    role,
    email,
    is_disabled,
    personal_phone,
    password_hash,
  });
};
// admin login user  update
const updateLoginAdminUser = async (data: AdminModel) => {
  const {
    username,
    is_disabled,
    name,
    personal_phone,
    password_hash,
    email,
    role,
    profile_image,
  } = data;
  return axiosInstance.put(`/auth/admin/update`, {
    profile_image,
    username,
    name,
    role,
    email,
    is_disabled,
    personal_phone,
    password_hash,
  });
};
const AdminService = {
  getAdminList,
  createAdmin,
  getAdminById,
  updateAdmin,
  updateLoginAdminUser,
};
export default AdminService;
