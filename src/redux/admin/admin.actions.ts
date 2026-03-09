// store
import { AppThunk } from "../store";
import {
  CREATE_ADMIN,
  FAIL,
  GET_ADMIN_BY_ID,
  GET_ADMIN_LIST,
  SUCCESS,
  TOGGLE_STATUS,
  UPDATE_ADMIN,
} from "./admin.types";
// services
import AdminService from "../../api/admin.service";
// models and toaster
import { toast } from "react-toastify";
import { AdminModel } from "../../admin/models/Admin";
import { PaginationModel } from "../../shared/model/Pagination";
import { FilterModel } from "../../shared/model/FilterModel";
import { toTitleCase } from "../../utils/TitleCase";

//get admin list
export const getAdminList =
  (data: FilterModel): AppThunk =>
    async (dispatch) => {
      return AdminService.getAdminList(data).then(
        (response) => {
          dispatch({
            type: GET_ADMIN_LIST,
            payload: {
              adminData: response.adminList,
              paginationData: response.paginationDetails,
            },
          });
          // toast.success(toTitleCase("Admin List Fetched Successfully!"));
          return Promise.resolve();
        },
        (error) => {
          const message =
            (error.response &&
              error.response.data &&
              error.response.data.message) ||
            error.message ||
            error.toString();

          toast.warning(message, { autoClose: false });
        }
      );
    };

// create admin
export const registerAdmin =
  (data: AdminModel): AppThunk =>
    async (dispatch) => {
      return AdminService.createAdmin(data).then(
        (response) => {
          if (response.status === 201 || response.status === 200) {
            dispatch({
              type: CREATE_ADMIN,
            });
            dispatch({
              type: SUCCESS,
            });
           toast.success( toTitleCase(data.username + " have successfully created...!"));
            return Promise.resolve();
          }
        },
        (error) => {
          dispatch({
            type: FAIL,
          });

          const message =
            (error.response &&
              error.response.data &&
              error.response.data.message) ||
            error.message ||
            error.toString();
          toast.warning(message, { autoClose: false });
        }
      );
    };

//update admin
export const updateAdmin =
  (data: AdminModel, id: number): AppThunk =>
    async (dispatch) => {
      return AdminService.updateAdmin(data, id).then(
        (response) => {
          if (response.status === 201 || response.status === 200) {
            dispatch({
              type: UPDATE_ADMIN,
            });

            dispatch({
              type: SUCCESS,
            });

            toast.success(toTitleCase(data.username + " have successfully updated...!"));
            return Promise.resolve();
          }
        },
        (error) => {
          dispatch({
            type: FAIL,
          });
          const message =
            (error.response &&
              error.response.data &&
              error.response.data.message) ||
            error.message ||
            error.toString();
          toast.warning(message, { autoClose: false });
        }
      );
    };
//update admin
export const updateLoginAdminUser =
  (data: AdminModel): AppThunk =>
    async (dispatch) => {
      return AdminService.updateLoginAdminUser(data).then(
        (response) => {
          if (response.status === 201 || response.status === 200) {
            dispatch({
              type: UPDATE_ADMIN,
            });

            dispatch({
              type: SUCCESS,
            });

            toast.success(toTitleCase(data.username + " have successfully updated...!"));
            return Promise.resolve();
          }
        },
        (error) => {
          dispatch({
            type: FAIL,
          });
          const message =
            (error.response &&
              error.response.data &&
              error.response.data.message) ||
            error.message ||
            error.toString();
          toast.warning(message, { autoClose: false });
        }
      );
    };

export const getAdminById =
  (adminId: number): AppThunk =>
    async (dispatch) => {
      return AdminService.getAdminById(adminId).then(
        (response) => {
          dispatch({
            type: GET_ADMIN_BY_ID,
            payload: { adminData: response },
          });
          return Promise.resolve();
        },
        (error) => {
          const message =
            (error.response &&
              error.response.data &&
              error.response.data.message) ||
            error.message ||
            error.toString();
          toast.warning(message, { autoClose: false });
        }
      );
    };

export const toggleAdminStatus = (): AppThunk => async (dispatch) => {
  dispatch({
    type: TOGGLE_STATUS,
  });
};
