import { AppThunk } from "../store";
import {
  ADD_BROKERAGE,
  ADD_LINKED_ACCOUNT,
  ADD_OTHER_CONTACT,
  ADD_TITLE_COMPANY,
  CLEAR_ADMIN_CREATE_USER_ADDRESS,
  CLEAR_UPDATE_PROFILE_ADDRESS,
  CUSTOMER_ADD_BY_ADMIN_SUCCESS,
  DELETE_BROKERAGE,
  DELETE_CUSTOMER_BY_ADMIN,
  DELETE_OTHER_CONTACT,
  DELETE_TITLE_COMPANY,
  EDIT_OTHER_CONTACT_LIST,
  EDIT_TITLE_COMPANY,
  FETCH_TITLE_COMPANIES_LIST,
  GET_ADMIN_CREATE_USER_ADDRESS,
  GET_BROKERAGES_LIST,
  GET_CUSTOMER_LINKED_ACCOUNT_LIST,
  GET_LINKED_ACCOUNTS_LIST,
  GET_LINKED_SUB_ACCOUNT_LIST,
  GET_OTHER_CONTACT_LIST,
  GET_UPDATE_PROFILE_ADDRESS,
  GET_USERS_LIST,
  GET_USER_BY_ID,
  GET_USER_BY_TOKEN,
  REMOVE_LINKED_ACCOUNT,
  REQUEST_FAIL,
  RESET_USER_STATE,
  TOGGLE_REQUEST_STATUS,
  TOGGLE_WEB_LOCATION,
  UPDATE_BROKER_BY_ADMIN_SUCCESS,
  UPDATE_FAIL,
  UPDATE_SUCCESS,
  UPDATE_USER_BY_ADMIN_SUCCESS,
} from "./user.types";
// services
import BrokerageService from "../../api/brokerage.service";
import UserService from "../../api/user.service";
// models and toaster
import { toast } from "react-toastify";
import { UserProfileModel } from "../../shared/model/UserProfile";
import { FilterModel } from "../../shared/model/FilterModel";
import { transformNameAndIdToOption } from "../../utils/DropdownOptions";
import {
  REQUEST_FAIL_OTHER_CONTACTS,
  REQUEST_SUCCESS,
  REQUEST_SUCCESS_OTHER_CONTACTS,
} from "../status/status.types";
import OtherContactService from "../../api/otherContact.service";
import { OtherContactModel } from "../../shared/model/OtherContact";
import { toTitleCase } from "../../utils/TitleCase";
import { FormOtherContact } from "../../admin/pages/ManageUsers/UserProfile/UserSchema";
import { Dispatch } from 'redux';



const handleRequest = async (
  dispatch: Dispatch,
  serviceFunction: (data: any, id?: string | number) => Promise<any>,
  successType: string,
  successMessage: string,
  data: any,
  id?: string | number
) => {
  try {
    const response = await serviceFunction(data, id);

    if (response.status === 201 || response.status === 200) {
      dispatch({
        payload: { user: data, id: id },
        type: successType,
      });

      toast.success(toTitleCase(successMessage));
      return Promise.resolve();
    }
  } catch (error) {
    const message =
      (error.response && error.response.data && error.response.data.message) ||
      error.message ||
      error.toString();

    toast.warning(message, { autoClose: false });
    // return Promise.reject(); // Uncomment this line if you want to reject the promise on error.
  }
};

export const updateUserByAdmin: (
  data: UserProfileModel,
  id: number
) => AppThunk = (data, id) => async (dispatch) =>
  handleRequest(dispatch, UserService.updateCustomerByAdmin, UPDATE_USER_BY_ADMIN_SUCCESS, "Agent Successfully updated!", data, id);

export const createCustomerByAdmin: (data: UserProfileModel) => AppThunk = (data) => async (dispatch) =>
  handleRequest(dispatch, UserService.createCustomerByAdmin, CUSTOMER_ADD_BY_ADMIN_SUCCESS, "Agent successfully created!", data);

export const updateBrokerByAdmin: (
  data: UserProfileModel,
  id: number
) => AppThunk = (data, id) => async (dispatch) =>
  handleRequest(dispatch, BrokerageService.updateBrokerage, UPDATE_BROKER_BY_ADMIN_SUCCESS, "Brokerage Successfully updated", data, id);

export const addBrokerage: (data: any) => AppThunk = (data) => async (dispatch) =>
  handleRequest(dispatch, BrokerageService.addBrokerage, ADD_BROKERAGE, "Brokerage successfully created", data);

export const addTitleCompany: (data: any) => AppThunk = (data) => async (dispatch) =>
  handleRequest(dispatch, UserService.addTitleCompany, ADD_TITLE_COMPANY, "Title Company created!", data);

export const editTitleCompany: (
  data: any,
  id: number
) => AppThunk = (data, id) => async (dispatch) => {
  let tcData = data;
  if (tcData.intent) {
    let updatedIntentString: string = data.intent.join();
    tcData.intent = updatedIntentString;
  }
  tcData.market_id = +data.market_id;
  // tcData.name = tcData.firstName + " " + tcData.lastName;

  return handleRequest(dispatch, UserService.editTitleCompany, EDIT_TITLE_COMPANY, "Title Company have successfully updated!", tcData, id);
};

// get brokerage list
export const getBrokerageList =
  (data: FilterModel): AppThunk =>
    async (dispatch) => {
      return BrokerageService.getBrokerageList(data).then(
        (response) => {
          dispatch({
            type: GET_BROKERAGES_LIST,
            payload: {
              brokerageList: response.brokerageList,
              paginationData: response.paginationDetails,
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

          toast.warning(message, { autoClose: false });
          return Promise.reject();
        }
      );
    };

export const addBrokerageOther =
  (data: any): AppThunk =>
    async (dispatch) => {
      let updatedIntentString: string = data.intent && data.intent.join();
      data.intent = updatedIntentString;
      return BrokerageService.addBrokerage(data).then(
        (response) => {
          if (response.status === 201 || response.status === 200) {
            dispatch({
              type: ADD_BROKERAGE,
              payload: { brokerage: response },
            });
            // getBrokerageList(); //commented out due to pagination
          }
          toast.success(
            toTitleCase(
              "Brokerage" + " " + data.name + " have successfully created ...!"
            )
          );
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
//get linked account list
export const getLinkedAccountList = (): AppThunk => async (dispatch) => {
  return UserService.getLinkedAccountList().then(
    (response) => {
      dispatch({
        type: GET_LINKED_ACCOUNTS_LIST,
        payload: { linkedAccountList: response.data },
      });
      // toast.success(toTitleCase("LinkedAccounts List Fetched Successfully ...!"));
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
      return Promise.reject();
    }
  );
};
export const update =
  (data: UserProfileModel, id: number): AppThunk =>
    async (dispatch) => {
      try {
        const response = await UserService.update(data, id);

        if (response.status === 200 || response.status === 201) {
          return "success";
        } else {
          const message =
            (response.data && response.data.message) ||
            "Registration failed. Please try again.";
          return message;
        }
      } catch (error) {
        dispatch({
          type: REQUEST_FAIL,
        });
        dispatch({
          type: UPDATE_FAIL,
        });
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          "An error occurred during update.";
        toast.warning(message, { autoClose: false });
        return message;
      }
    };
// get agents list
export const getUserList =
  (data: FilterModel): AppThunk =>
    async (dispatch) => {
      return UserService.getUserList(data).then(
        (response) => {
          dispatch({
            type: GET_USERS_LIST,
            payload: {
              userList: response.userList,
              paginationData: response.paginationDetails,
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
          toast.warning(message, { autoClose: false });
        }
      );
    };

// get user by ID
const handleResponse = async (promise, successAction, dispatch) => {
  try {
    const response = await promise;
    dispatch({
      type: successAction,
      payload: { user: response.data },
    });
    return Promise.resolve();
  } catch (error) {
    const message =
      (error.response &&
        error.response.data &&
        error.response.data.message) ||
      error.message ||
      error.toString();

    toast.warning(message, { autoClose: false });
    return Promise.reject();
  }
};

export const getUserById = (id: number): AppThunk => async (dispatch) => {
  return handleResponse(UserService.getUserById(id), GET_USER_BY_ID, dispatch);
};

export const getTitleCompanyById = (id: string): AppThunk => async (dispatch) => {
  return handleResponse(UserService.getTitleCompanyById(id), GET_USER_BY_ID, dispatch);
};

// get broker det by id
export const getBrokerageById =
  (id: string): AppThunk =>
    async (dispatch) => {
      return BrokerageService.getBrokerageById(id).then(
        (response) => {
          dispatch({
            type: GET_USER_BY_ID,
            payload: { user: response },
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
        }
      );
    };

//   };

export const getUpdateProfileAddress =
  (Address: any): AppThunk =>
    async (dispatch) => {
      dispatch({
        type: GET_UPDATE_PROFILE_ADDRESS,
        payload: {
          address: Address.formattedAddress,
          city: Address.city,
          state: Address.state,
          postalCode: Address.postalCode,
        },
      });
    };
export const clearUpdateProfileAddress = (): AppThunk => async (dispatch) => {
  dispatch({
    type: CLEAR_UPDATE_PROFILE_ADDRESS,
  });
};
export const getUserByToken = (): AppThunk => async (dispatch) => {
  return UserService.getUserByToken().then(
    (response) => {
      const userData = response.data;
      const markets = userData && transformNameAndIdToOption(userData.markets);
      if (userData) {
        userData.markets = markets;
      }
      dispatch({
        type: GET_USER_BY_TOKEN,
        payload: { user: userData },
      });
      // toast.success(toTitleCase("user List Fetched Successfully ...!"));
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
      //return Promise.reject();
    }
  );
};


//getAdminCreateUserAddress
export const getAdminCreateUserAddress =
  (Address): AppThunk =>
    async (dispatch) => {
      dispatch({
        type: GET_ADMIN_CREATE_USER_ADDRESS,
        payload: {
          address: Address.address.formattedAddress,
          city: Address.address.city,
          state: Address.address.state,
          postalCode: Address.address.postalCode,
        },
      });
    };

//clearAdminCreateUserAddress
export const clearAdminCreateUserAddress = (): AppThunk => async (dispatch) => {
  dispatch({
    type: CLEAR_ADMIN_CREATE_USER_ADDRESS,
  });
};

//get customer list accounts by id
export const getCustomerLinkedAccountById =
  (id: number): AppThunk =>
    async (dispatch) => {
      return UserService.getCustomerLinkedAccountById(id).then(
        (response) => {
          dispatch({
            type: GET_CUSTOMER_LINKED_ACCOUNT_LIST,
            payload: { linkedAccountList: response.data },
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
// get title_company det by id
export const getLinkedSubAccountList =
  (id: number): AppThunk =>
    async (dispatch) => {
      return UserService.getLinkedSubAccountList(id).then(
        (response) => {
          dispatch({
            type: GET_LINKED_SUB_ACCOUNT_LIST,
            payload: { linkedSubAccountList: response },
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
export const addLinkedAccount =
  (data: any, parentId): AppThunk =>
    async (dispatch) => {
      return UserService.addLinkedAccount(data, parentId).then(
        (response) => {
          dispatch({
            type: ADD_LINKED_ACCOUNT,
          });
          dispatch(getLinkedAccountList());
          toast.success(toTitleCase("User Successfully linked"));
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
          //return Promise.reject();
        }
      );
    };
export const addLinkedAccountAdmin =
  (data: any, parentId): AppThunk =>
    async (dispatch) => {
      return UserService.addLinkedAccount(data, parentId).then(
        (response) => {
          dispatch({
            type: ADD_LINKED_ACCOUNT,
          });
          dispatch(getCustomerLinkedAccountById(parentId));
          toast.success(toTitleCase("User Successfully linked"));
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
          //return Promise.reject();
        }
      );
    };
//delete title company
export const removeLinkedAccount =
  (customerId: number, parentId: number): AppThunk =>
    async (dispatch) => {
      return UserService.removeLinkedAccount(customerId, parentId).then(
        (response) => {
          dispatch({
            type: REMOVE_LINKED_ACCOUNT,
          });
          dispatch(getLinkedAccountList());
          dispatch(getLinkedSubAccountList(customerId));

          toast.success(toTitleCase("User Successfully unlinked"));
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
          //return Promise.reject();
        }
      );
    };
//delete linked account by admin
export const removeLinkedAccountByAdmin =
  (customerId: number, parentId: number): AppThunk =>
    async (dispatch) => {
      return UserService.removeLinkedAccount(customerId, parentId).then(
        (response) => {
          dispatch({
            type: REMOVE_LINKED_ACCOUNT,
          });
          dispatch(getCustomerLinkedAccountById(parentId));

          toast.success(toTitleCase("User Successfully unlinked"));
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
          //return Promise.reject();
        }
      );
    };
//delete sub linked account by admin
export const removeSubLinkedAccountByAdmin =
  (customerId: number, parentId: number): AppThunk =>
    async (dispatch) => {
      return UserService.removeLinkedAccount(customerId, parentId).then(
        (response) => {
          dispatch({
            type: REMOVE_LINKED_ACCOUNT,
          });
          dispatch(getLinkedSubAccountList(parentId));

          // toast.success(toTitleCase("User Successfully unlinked"));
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
          //return Promise.reject();
        }
      );
    };
// get all title_companies
export const getTitleCompaniesList =
  (data: FilterModel): AppThunk =>
    async (dispatch) => {
      return UserService.getTitleCompaniesList(data).then(
        (response: any) => {
          dispatch({
            type: FETCH_TITLE_COMPANIES_LIST,
            payload: {
              titleCompaniesList: response.titleCompanyList,
              paginationData: response.paginationDetails,
            },
          });
          // toast.success(toTitleCase("Title Company List fetched successfully...!"));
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
          //return Promise.reject();
        }
      );
    };





// delete title_company det by id
export const deleteTitleCompany =
  (id: string): AppThunk =>
    async (dispatch) => {
      return UserService.deleteTitleCompany(id).then(
        (response) => {
          dispatch({
            type: DELETE_TITLE_COMPANY,
          });
          // toast.success(toTitleCase(" have successfully deleted ...!"));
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
//delete user by admin
export const deleteBrokerage =
  (id: string): AppThunk =>
    async (dispatch) => {
      return BrokerageService.deleteBrokerage(id).then(
        (response) => {
          dispatch({
            type: DELETE_BROKERAGE,
          });
          // toast.success(toTitleCase(" have successfully deleted ...!"));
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
//delete user by admin
export const deleteCustomerByAdmin =
  (id: string): AppThunk =>
    async (dispatch) => {
      return UserService.deleteCustomerByAdmin(id).then(
        (response) => {
          dispatch({
            type: DELETE_CUSTOMER_BY_ADMIN,
          });
          // toast.success(toTitleCase(" have successfully deleted ...!"));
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


// get broker det by id
export const addOtherContact =
  (data: OtherContactModel): AppThunk =>
    async (dispatch) => {
      return OtherContactService.addOtherContact(data).then(
        (response) => {
          dispatch({
            type: ADD_OTHER_CONTACT,
            payload: { otherContact: response },
          });
          dispatch({
            type: REQUEST_SUCCESS_OTHER_CONTACTS,
          });
          toast.success(
            toTitleCase("Other Contact have successfully added ...!")
          );
          return Promise.resolve();
        },
        (error) => {
          dispatch({
            type: REQUEST_FAIL_OTHER_CONTACTS,
          });
          const message =
            (error.response &&
              error.response.data &&
              error.response.data.message) ||
            error.message ||
            error.toString();
        }
      );
    };
// delete other contact
export const deleteOtherContact = (contactId: number): AppThunk =>
  async (dispatch) => {
    return OtherContactService.deleteOtherContact(contactId).then(
      (response) => {
        dispatch({
          type: DELETE_OTHER_CONTACT,

        });
        // toast.success(toTitleCase("Payement card List Fetched Successfully ...!"));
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
        //return Promise.reject();
      }
    );
  };
//get other contact list
export const getOtherContactList =
  (data: FilterModel): AppThunk =>
    async (dispatch) => {
      return OtherContactService.getOtherContactList(data).then(
        (response) => {
          dispatch({
            type: GET_OTHER_CONTACT_LIST,
            payload: { otherContactList: response },
          });
          // toast.success(toTitleCase("Market List Fetched Successfully ...!"));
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

//put other contact list
export const editOtherContactList =
  (data: FormOtherContact, contactIdOtherContact: number, emailContactIdOtherContact: number, cutomerEmailIdOtherContact: number): AppThunk =>
    async (dispatch) => {
      return OtherContactService.updateOtherContact(data, contactIdOtherContact, emailContactIdOtherContact, cutomerEmailIdOtherContact).then(
        (response) => {
          dispatch({
            type: EDIT_OTHER_CONTACT_LIST,
            payload: { otherContact: response },
          });
          dispatch({
            type: REQUEST_SUCCESS_OTHER_CONTACTS,
          });
          toast.success(
            toTitleCase("Other Contact have successfully Edited ...!")
          );
          return Promise.resolve();
        },
        (error) => {
          dispatch({
            type: REQUEST_FAIL_OTHER_CONTACTS,
          });
          const message =
            (error.response &&
              error.response.data &&
              error.response.data.message) ||
            error.message ||
            error.toString();
        }
      );
    };
export const toggleUserDataStatus = (): AppThunk => async (dispatch) => {
  dispatch({
    type: TOGGLE_REQUEST_STATUS,
  });
};

export const toggleWebLocation =
  (location: string): AppThunk =>
    async (dispatch) => {
      dispatch({
        type: TOGGLE_WEB_LOCATION,
        payload: { location: location },
      });
    };

//  fall_back
export const resetUserState =
  (): AppThunk =>
    async (dispatch) => {
      dispatch({
        type: RESET_USER_STATE,
      });

    };