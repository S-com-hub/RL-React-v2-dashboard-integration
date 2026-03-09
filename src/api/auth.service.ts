import { UserProfileModel } from "../shared/model/UserProfile";
import { AffiliateModel } from "../admin/models/AffiliateModel";
import { LoginRequestModel } from "../shared/model/LoginRequest";
import { ResetPasswordRequestModel } from "../shared/model/ResetPasswordRequest";
import { TokenModel } from "../shared/model/Token";
import axiosInstance from "./interceptors/axios";
import TokenService from "./token.service";
import AffiliateService from "./affiliate.service";
import {clearDataFromLocalStorage} from "../utils/FileReader";
import { AdminModel } from "../admin/models/Admin";
import { LoginType } from "../enums/login-type.enum";

//  login
const login = async (loginData: LoginRequestModel) => {
  const { username, password } = loginData;
  const response = await axiosInstance.post("/auth/login", {
    username,
    password,
    login_device: 1,
  });
  if (response.data.data.accessToken) {
    TokenService.setUser(response.data.data);
  }

  const customer: UserProfileModel = response.data.data.customer;
  const loginType : LoginType = response.data.data.login_type;
  const admin : AdminModel = response.data.data.admin;
  const affiliate : AffiliateModel = response.data.data.affiliate;
  const { accessToken, refreshToken } = response.data.data;

  let token: TokenModel = {
    accessToken,
    refreshToken,
  };

  const data = {
    loginType,
    customer,
    admin,
    affiliate,
    token,
  };

  return data;
};

const registerAffiliate = async (data: AffiliateModel) => {
  const {
    affiliate_type,
    first_name,
    last_name,
    email,
    phone,
    brokerage_name,
    brokerage_id,
    title_company_name,
    title_company_id,
    password,
  } = data;
  return axiosInstance.post("/affiliate", {
    first_name,
    last_name,
    email,
    phone,
    brokerage_name,
    brokerage_id,
    title_company_name,
    title_company_id,
    password,
  });
};

// registration
const register = async (data: UserProfileModel) => {
  const {
    first_name,
    last_name,
    photo_filename,
    logo_filename,
    username,
    email,
    phone,
    referral_from,
    referral_source_name,
    referral_source_id,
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
    email_type,
    email_intent,
    brokerage,
  } = data;
  return axiosInstance.post("/auth/register", {
    first_name,
    last_name,
    photo_filename,
    logo_filename,
    username,
    email,
    phone,
    referral_from,
    referral_source_name,
    referral_source_id,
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
    email_type,
    email_intent,
    brokerage,
  });
};

const refreshLogin = async () => {
  const response = await axiosInstance.get("/auth/refresh-login");
  return response;
};

// reset password request
const resetPasswordRequest = async (email: string) => {
  const response = await axiosInstance.post("/auth/reset-password/request", {
    email,
  });
  return response;
};

// reset password
const resetPassword = async (resetPasswordData: ResetPasswordRequestModel) => {
  const { userId, email, newPassword, userType } = resetPasswordData;
  const response = await axiosInstance.post("/auth/reset-password", {
    userId,
    email,
    newPassword,
    userType,
  });
  return response;
};

// verify email
const verifyEmail = async (verificationCode: string, userId: number, userType?: string) => {
  const response = await axiosInstance.post("/auth/reset-password/verify", {
    verificationCode,
    userId,
    userType,
  });
  return response;
};

// logout
const logout = async () => {
  TokenService.removeUser();
  clearDataFromLocalStorage('selectedFile');
};

// get currentUser
const getCurrentUser = async () => {
  return await JSON.parse(localStorage.getItem("user") as any);
};

// get userRole
const getCurrentUserRole = async () => {
  let role: string | null = null;
  const user = await JSON.parse(localStorage.getItem("user") as any);
  if (user && user.login_type === LoginType.admin) {
    if (user.admin.admin_roles.length > 1) {
      //iterate through all roles
      let roleHierarchy = ['owner', 'admin', 'employee'];
      let highestRole = null;
      user.admin.admin_roles.forEach( (roleData) => {
        let role = roleData.role;
        if (roleHierarchy.includes(role)) {
          if (highestRole === null) {
            highestRole = role;
          } else {
            // Compare the index in the hierarchy list
            if (roleHierarchy.indexOf(role) < roleHierarchy.indexOf(highestRole)) {
              highestRole = role;
            }
          }
        }
      })
      role = highestRole;
    } else {
      role = user.admin.admin_roles[0].role;
    }
  } else {
    role = "client";
  }
  return role;
};
const AuthService = {
  register,
  registerAffiliate,
  login,
  refreshLogin,
  logout,
  getCurrentUser,
  resetPassword,
  resetPasswordRequest,
  verifyEmail,
  getCurrentUserRole,
};
export default AuthService;
