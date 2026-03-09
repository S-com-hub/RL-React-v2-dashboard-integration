import { AnyAction } from "redux";
import { UserProfileModel } from "../../shared/model/UserProfile";
import { AffiliateModel } from "../../admin/models/AffiliateModel";
import { TokenModel } from "../../shared/model/Token";
import { AdminModel } from "../../admin/models/Admin";
import { LoginType } from "../../enums/login-type.enum";
import { login } from "./auth.actions";

const user = JSON.parse(localStorage.getItem("user") as any);
let loginType: LoginType, customer: any, token: any, affiliate: any, admin: any;
if (user) {
  loginType = user.login_type;
  customer = user.customer;
  token = user.token;
  affiliate = user.affiliate;
  admin = user.admin;
} else {
  loginType = LoginType.none;
  customer = null;
  token = null;
  affiliate = null;
  admin = null;
}
export interface AuthState {
  loginType: LoginType;
  customer?: UserProfileModel | null;
  admin?: AdminModel | null;
  isLoggedIn: boolean;
  token: TokenModel;
  resetPasswordEmail: string | null;
  resetPasswordUserType: string | null;
  emailVerifySuccess: boolean;
  emailValid: boolean;
  userId: number | null;
  role: string | null;
  brokerage: {
    brokerage_address?: string;
    brokerage_city?: string;
    brokerage_state?: string;
  };
  affiliate?: AffiliateModel | null;
}

const INITIAL_STATE = {
  loginType: LoginType.none,
  customer: customer,
  admin: admin,
  token: token,
  isLoggedIn: false,
  resetPasswordEmail: "",
  resetPasswordUserType: null,
  emailVerifySuccess: false,
  emailValid: false,
  userId: null,
  role: null,
  brokerage: {
    brokerage_address: "",
    brokerage_city: "",
    brokerage_state: "",
  },
  affiliate: affiliate,
};

export const authReducer = (
  state: AuthState = INITIAL_STATE,
  action: AnyAction
): AuthState => {
  const { type, payload } = action;

  switch (type) {
    case "LOGIN_SUCCESS": {
      return {
        ...state,
        isLoggedIn: true,
        loginType: payload.loginType,
        customer: payload.customer,
        admin: payload.admin,
        affiliate: payload.affiliate,
        token: payload.token,
      };
    }
    case "REFRESH_LOGIN": {
      return {
        ...state,
        affiliate: payload.affiliate,
      };
    }
    case "GET_USER_ROLE": {
      return {
        ...state,
        role: payload.role,
      };
    }
    case "LOGIN_FAILED": {
      return {
        ...state,
        isLoggedIn: false,
        customer: null,
        admin: null,
        affiliate: null,
        token: null,
      };
    }

    // case "LOGOUT": {
    //   return {
    //     ...state,
    //     currentUser: null,
    //     token: null,
    //     isLoggedIn: false,
    //     role: null,
    //     // user: null,
    //   };
    // }

    case "REFRESH_TOKEN": {
      return {
        ...state,
        token: { ...state.token, accessToken: payload },
      };
    }

    case "REGISTER_SUCCESS": {
      return {
        ...state,
        isLoggedIn: false,
      };
    }

    case "GET_CURRENT_USER": {
      return state;
    }


    case "RESET_PASSWORD_REQUEST": {
      return {
        ...state,
        resetPasswordEmail: payload.email,
        resetPasswordUserType: payload.userType,
      };
    }

    case "CLEAR_RESET_PASSWORD": {
      return {
        ...state,
        resetPasswordEmail: null,
        resetPasswordUserType: null,
      };
    }
    case "EMAIL_VERIFY_SUCCESS": {
      return {
        ...state,
        emailVerifySuccess: true,
        userId: payload.userId,
      };
    }
    case "CHECK_EMAIL": {
      return {
        ...state,
        emailValid: payload.emailValid,
      };
    }
    case "UPLOAD_BROKERAGE_ICON": {
      return {
        ...state,
        customer: {
          ...state.customer,
          brokerage_icon: payload.imageURL,
        },
      };
    }
    case "UPLOAD_TITLE_COMPANY_ICON": {
      return {
        ...state,
        customer: {
          ...state.customer,
          title_company_icon: payload.imageURL,
        },
      };
    }

    default:
      return state;
  }
};

export default authReducer;
