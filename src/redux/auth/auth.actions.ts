// store
import { AppThunk } from "../store";
import {
  CHECK_EMAIL,
  CLEAR_RESET_PASSWORD,
  EMAIL_VERIFY_SUCCESS,
  GET_USER_ROLE,
  LOGIN_FAIL,
  LOGIN_SUCCESS,
  LOGOUT,
  REFRESH_TOKEN,
  REFRESH_LOGIN,
  REGISTER_SUCCESS,
  RESET_PASSWORD,
  RESET_PASSWORD_REQUEST,
  UPDATE_PASSWORD_SUCCESS,
  UPLOAD_BROKERAGE_ICON,
  UPLOAD_FAIL,
  UPLOAD_TITLE_COMPANY_ICON,
} from "./auth.types";
// services
import AuthService from "../../api/auth.service";
import UserService from "../../api/user.service";
import UploadService from "../../api/upload.service";
// models and toaster
import { toast } from "react-toastify";
import { LoginRequestModel } from "../../shared/model/LoginRequest";
import { UserProfileModel } from "../../shared/model/UserProfile";
import { ChangePasswordModel } from "../../client/model/ChangePassword";
import { ResetPasswordRequestModel } from "../../shared/model/ResetPasswordRequest";
import { REQUEST_FAIL, REQUEST_SUCCESS } from "../status/status.types";
import { toTitleCase } from "../../utils/TitleCase";
import { AffiliateModel } from "../../admin/models/AffiliateModel";
import { LoginType } from "../../enums/login-type.enum";

export const refreshToken =
  (accessToken: string): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: REFRESH_TOKEN,
      payload: accessToken,
    });
  };

export const logout = (): AppThunk => async (dispatch) => {
  AuthService.logout();
  dispatch({
    type: LOGOUT,
  });
};

export const refreshLogin = (): AppThunk => {
  return async (dispatch) => {
    return AuthService.refreshLogin().then(
      (response) => {
      dispatch({
        type: REFRESH_LOGIN,
          payload: { 
            affiliate: response.data.data.affiliate as AffiliateModel,
          },
        });
    })
  }
}

export const login =
  (loginData: LoginRequestModel): AppThunk =>
  async (dispatch) => {
    return AuthService.login(loginData).then(
      (response) => {
        dispatch({
          type: LOGIN_SUCCESS,
          payload: { 
            admin : response.admin, 
            loginType : response.loginType,
            customer: response.customer, 
            token: response.token,
            affiliate: response.affiliate
          },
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

        dispatch({
          type: LOGIN_FAIL,
        });

        toast.warning(message, { autoClose: 5000, hideProgressBar: false });
        return Promise.reject();
      }
    );
  };

export const register = (data: UserProfileModel): AppThunk => {
  return async (dispatch) => {
    try {
      const response = await AuthService.register(data);

      if (response.status === 200 || response.status === 201) {
        return "success";
      } else {
        const message =
          (response.data && response.data.message) ||
          "Registration failed. Please try again.";
        return message;
      }
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        "An error occurred during registration.";
      toast.warning(message, { autoClose: false });
      return message;
    }
  };
};

export const registerAffiliate = (data: AffiliateModel): AppThunk => {
  return async (dispatch) => {
    try {
      const response = await AuthService.registerAffiliate(data);

      if (response.status === 200 || response.status === 201) {
        return "success";
      } else {
        const message =
          (response.data && response.data.message) ||
          "Affiliate registration failed. Please try again.";
        return message;
      }
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        "An error occurred during affiliate registration.";
      toast.warning(message, { autoClose: false });
      return message;
    }
  };
};

export const updatePassword =
  (data: ChangePasswordModel): AppThunk =>
  async (dispatch) => {
    return UserService.updatePassword(data).then(
      (response) => {
        dispatch({
          payload: { currentUser: data },
          type: UPDATE_PASSWORD_SUCCESS,
        });
        dispatch({
          type: REQUEST_SUCCESS,
        });
        toast.success(toTitleCase("Password Updated Successfully"));
        return Promise.resolve();
      },
      (error) => {
        dispatch({
          type: REQUEST_FAIL,
        });
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        toast.warning(message, { autoClose: false });
        return Promise.reject();
      }
    );
  };

export const changePassword = (email: string): AppThunk => {
  return async (dispatch) => {
    try {
      const response = await AuthService.resetPasswordRequest(email);

      if (response.status === 200 || response.status === 201) {
        const toEmail = response.data.data.to_email;
        dispatch({
          type: RESET_PASSWORD_REQUEST,
          payload: { email: toEmail }
        });

        // Return success message
        return response.data.data;
      } else {
        const message =
          (response.data && response.data.message) ||
          "Send confirmation failed";
        const errorMessage = toTitleCase(message);

        // Return error message
        return errorMessage;
      }
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        "An error occurred during send confirmation email";
      const errorMessage = toTitleCase(message);

      // Toast warning in case of error
      toast.warning(errorMessage, { autoClose: false });

      // Return error message
      return errorMessage;
    }
  };
};

// // reset password
export const setNewPassword = (data: ResetPasswordRequestModel): AppThunk => {
  return async (dispatch) => {
    try {
      const response = await AuthService.resetPassword(data);

      if (response.status === 200 || response.status === 201) {
        dispatch({
          type: RESET_PASSWORD,
        });

        // Return success message
        return "success";
      } else {
        const message =
          (response.data && response.data.message) ||
          "Reset password  failed";
        const errorMessage = toTitleCase(message);

        // Return error message
        return errorMessage;
      }
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        "An error occurred during reset password";
      const errorMessage = toTitleCase(message);

      // Toast warning in case of error
      toast.warning(errorMessage, { autoClose: false });

      // Return error message
      return errorMessage;
    }
  };
};
// clear reset password
export const clearResetPassword = (): AppThunk => async (dispatch) => {
  dispatch({
    type: CLEAR_RESET_PASSWORD,
  });
  return Promise.resolve();
};

//email verification
export const emailVerification = (verificationCode: string, userId: number, userType?: string): AppThunk => {
  return async (dispatch) => {
    try {
      const response = await AuthService.verifyEmail(verificationCode, userId, userType);
      if (response.status === 200 || response.status === 201) {

        dispatch({
          type: EMAIL_VERIFY_SUCCESS,
          payload: {
            userId,
          },
        });

        const email = response.data.data.resetPasswordEmail;
        const userType = response.data.data.userType;
        if (email) {
          await dispatch({
            type: RESET_PASSWORD_REQUEST,
            payload: {
              email,
              userType,
            }
          })
        }

        return 'success';
      }
      else{
        const message =
          (response.data && response.data.message) ||
          "Error while verifying token";
        const errorMessage = toTitleCase(message);

        // Return error message
        return errorMessage;
      }
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        "Error while verifying token";
      const errorMessage = toTitleCase(message);

      // Toast warning in case of error
      toast.warning(errorMessage, { autoClose: false });

      // Return error message
      return errorMessage;
    }
  };
};


// upload icon
export const uploadBrokerageIcon =
  (data: any): AppThunk =>
  async (dispatch) => {
    return UploadService.uploadBrokerageIcon(data).then(
      (response) => {
        dispatch({
          type: UPLOAD_BROKERAGE_ICON,
          payload: { imageURL: response.data.data.image_url.Location },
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
        dispatch({
          type: UPLOAD_FAIL,
        });
        toast.warning(message, { autoClose: false });
        return Promise.reject();
      }
    );
  };
// upload icon tc
export const uploadTitleCompany =
  (data: any): AppThunk =>
  async (dispatch) => {
    return UploadService.uploadTitleCompanyIcon(data).then(
      (response) => {
        dispatch({
          type: UPLOAD_TITLE_COMPANY_ICON,
          payload: { imageURL: response.data.data.image_url.Location },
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
        dispatch({
          type: UPLOAD_FAIL,
        });
        toast.warning(message, { autoClose: false });
        return Promise.reject();
      }
    );
  };

export const getCurrentUserRole = (): AppThunk => async (dispatch) => {
  return AuthService.getCurrentUserRole().then((response) => {
    dispatch({
      type: GET_USER_ROLE,
      payload: { role: response },
    });
    return Promise.resolve();
  });
};
