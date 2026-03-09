// store
import { AppThunk } from "../store";
import {
  ADD_DIRECT_DISCOUNT,
  ADD_PLAN_REQUEST_DATA,
  ADD_PROPERTY_DETAIL,
  ADD_TIME_TO_ORDER,
  ADD_TO_INV_ORDER,
  ADD_TO_META,
  ADD_TO_ORDER,
  CHECKOUT_ORDER,
  CLEAR_ORDER,
  DECREASE_DISTANCE_CHARGE,
  DECREASE_ORDER_QUANTITY,
  FLUSH_CART,
  GET_INV_ORDER,
  GET_ORDER_LIST,
  GET_ORDER_LIST_BY_CUSTOMER_ID,
  GET_ORDER_SUMMARY_SNAPSHOT,
  INCREASE_DISTANCE_CHARGE,
  INCREASE_ORDER_QUANTITY,
  ORDER_NUMBER,
  REMOVE_FROM_INV_ORDER,
  REMOVE_FROM_ORDER,
  REMOVE_TIME_FROM_ORDER,
  RESET_ORDER_STATE,
  SET_DISTANCE_CHARGE, SET_FULLY_BOOKED_DATES, SET_PACKAGE_WITH_POST,
  SET_PLAN_DISCOUNT,
  SET_PLAN_TIME,
  SET_PLAN_TOTAL,
  UPDATE_PLAN_TOTAL,
  SET_CUSTOMER_DETAIL,
  SET_APPOINTMENT_DETAIL,
  ADD_UNSELECT_PACKAGE,
  UPDATE_CART_ITEM_PRICE,
  GET_AFFILIATE_CREDIT_BALANCE,
  ADD_AFFILIATE_CREDIT,
  GET_AFFILIATE_CONFIG, CLEAR_UNSELECT_PACKAGE
} from "./order.types";
// services
import OrderService from "../../api/order.service";
// model and toaster
import { toast } from "react-toastify";
import { PropertyDetailModel } from "../../client/model/PropertyDetail";
import { FilterModel } from "../../shared/model/FilterModel";
import { CartItemModel, UnselectPostModel } from "../../client/model/CartItem";

import { PlanRequestModel } from "../../client/model/PlanRequest";

import { removeCommas } from "../../utils/TextFormat";
import { MetaModel } from "../../client/model/Meta";
import { toTitleCase } from "../../utils/TitleCase";
import { CheckoutModel } from "../../client/model/Checkout";

// Get User Orders
export const getOrderList =
  (data: FilterModel): AppThunk =>
  async (dispatch) => {
    return OrderService.getUserOrderList(data).then(
      (response) => {
        dispatch({
          type: GET_ORDER_LIST,
          payload: {
            orderList: response.orderList,
            paginationData: response.paginationDetails,
          },
        });

        // toast.success(toTitleCase("Order List Fetched Successfully ...!"));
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

// Get User Orders by Id cancelled , active ,complete
export const getUserOrderListByCustomerId =
  (data: FilterModel, id: number): AppThunk =>
  async (dispatch) => {
    return OrderService.getUserOrderListByCustomerId(data, id).then(
      (response) => {
        dispatch({
          type: GET_ORDER_LIST_BY_CUSTOMER_ID,
          payload: {
            orderList: response.orderList,
            paginationData: response.paginationDetails,
          },
        });

        // toast.success(toTitleCase("Order List Fetched Successfully ...!"));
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

export const setDiscountData =
  (data: number): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: ADD_DIRECT_DISCOUNT,
      payload: { discount: data },
    });
  };

export const addPropertyDetail =
  (partialData: Partial<PropertyDetailModel>): AppThunk =>
  async (dispatch, getState) => {
    // Get the current state, which contains the existing data
    const currentState = getState();
    // Merge the partialData with the existing propertyDetail data
    const mergedData: PropertyDetailModel = {
      ...currentState.propertyDetail,
      ...partialData,
    };

    dispatch({
      type: ADD_PROPERTY_DETAIL,
      payload: { propertyDetail: mergedData },
    });
  };

// cart
export const addToOrder =
  (cartItem: CartItemModel): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: ADD_TO_ORDER,
      payload: cartItem,
    });
    // toTitleCase(toast.success(cartItem.name + " Addon Added to Cart Successfully");
  };
export const clearOrder = (): AppThunk => async (dispatch) => {
  dispatch({
    type: CLEAR_ORDER,
  });
  // toTitleCase(toast.success(cartItem.name + " Addon Added to Cart Successfully");
};

export const addToDistance = (): AppThunk => async (dispatch) => {
  dispatch({
    type: INCREASE_DISTANCE_CHARGE,
  });
  // toTitleCase(toast.success(cartItem.name + " Addon Added to Cart Successfully");
};

export const removeFormDistance = (): AppThunk => async (dispatch) => {
  dispatch({
    type: DECREASE_DISTANCE_CHARGE,
  });
  // toTitleCase(toast.success(cartItem.name + " Addon Added to Cart Successfully");
};
export const addTimeToOrder =
  (cartItem: CartItemModel): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: ADD_TIME_TO_ORDER,
      payload: cartItem,
    });
    // toTitleCase(toast.success(cartItem.name + " Addon Added to Cart Successfully");
  };
export const removeTimeFromOrder =
  (cartItem: CartItemModel): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: REMOVE_TIME_FROM_ORDER,
      payload: cartItem,
    });
    // toast.success(toTitleCase(cartItem.name + " Addon Added to Cart Successfully"));
  };

export const setPlanTime =
  (time: number): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: SET_PLAN_TIME,
      payload: { planTime: time },
    });
    // toast.success(toTitleCase("Plan" + data.name + "selected"));
  };

export const removeFromOrder =
  (code: string): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: REMOVE_FROM_ORDER,
      payload: { code },
    });
    // toast.success(toTitleCase(cartItem.name + " Addon Removed from Cart Successfully"));
  };

export const incrementOrderQuantity =
  (id: string): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: INCREASE_ORDER_QUANTITY,
      payload: id,
    });

    // toast.success(toTitleCase(" Quantity Incremented"));
  };

export const setDistanceCharge =
  (distanceCharge: number): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: SET_DISTANCE_CHARGE,
      payload: { distanceCharge },
    });

    // toast.success(toTitleCase(" Distance Charge Added"));
  };

export const setPlanTotal =
  (planTotal: number): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: SET_PLAN_TOTAL,
      payload: { planTotal },
    });

    // toast.success(toTitleCase(" Distance Charge Added"));
  };

export const updatePlanTotal =
  (amount: number): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: UPDATE_PLAN_TOTAL,
      payload: { amount },
    });

    // toast.success(toTitleCase(" Distance Charge Added"));
  };
export const setPlanDiscount =
  (planDiscount: number): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: SET_PLAN_DISCOUNT,
      payload: { planDiscount },
    });

    // toast.success(toTitleCase(" Distance Charge Added"));
  };

export const decrementOrderQuantity =
  (id: string): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: DECREASE_ORDER_QUANTITY,
      payload: id,
    });
    // toast.success(toTitleCase(" Quantity Decremented"));
  };

export const getCartQuantity = (): AppThunk => async (dispatch) => {
  dispatch({
    type: ORDER_NUMBER,
  });
};
export const getInvOrder = (): AppThunk => async (dispatch) => {
  dispatch({
    type: GET_INV_ORDER,
  });
};
export const addToInvOrder =
  (code: string): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: ADD_TO_INV_ORDER,
      payload: { code },
    });
  };
export const removeFromInvOrder =
  (code: string): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: REMOVE_FROM_INV_ORDER,
      payload: { code },
    });
  };
export const getOrderSummarySnapshot = (): AppThunk => async (dispatch) => {
  dispatch({
    type: GET_ORDER_SUMMARY_SNAPSHOT,
  });
};

export const addPlanRequestData =
  (data: PlanRequestModel): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: ADD_PLAN_REQUEST_DATA,
      payload: {
        planRequestData: {
          square_foot: removeCommas(data.square_foot),
          zip_code: data.zip_code,
          discount_code: data.discount_code,
          market: data.market,
          marketId: data.marketId,
          access_prop_type: data.access_prop_type,
          parcel_number: data.parcel_number,
          property_address: data.property_address,
          state: data.state,
          city: data.city,
          unit: data.unit,
        },
      },
    });
  };
export const removePlanRequestData = (): AppThunk => async (dispatch) => {
  dispatch({
    type: ADD_PLAN_REQUEST_DATA,
    payload: {
      planRequestData: {
        square_foot: null,
        zip_code: null,
        discount_code: null,
        market: null,
        marketId: null,
        access_prop_type: null,
        parcel_number: null,
        property_address: null,
        state: null,
        city: null,
        unit: null,
      },
    },
  });
};

export const clearCart = (): AppThunk => async (dispatch) => {
  dispatch({
    type: FLUSH_CART,
  });
};

// update meta

export const updateMeta =
  (code: string, meta: MetaModel): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: ADD_TO_META,
      payload: { meta, code },
    });

    // toast.success(toTitleCase(" Quantity Incremented"));
  };

//  checkoutOrder
export const checkoutOrder = (data: CheckoutModel): AppThunk => {
  return async (dispatch) => {
    try {
      const response = await OrderService.checkoutOrder(data);

      if (response.status === 201 || response.status === 200) {
        dispatch({
          type: CHECKOUT_ORDER,
        });

        return response;
      } else {
        const message =
          (response.data && response.data.message) ||
          "Order checkout failed. Please try again.";
        const errorMessage = toTitleCase(message);
        return errorMessage;
      }
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        "An error occurred during order checkout.";
      const errorMessage = toTitleCase(message);

      toast.warning(errorMessage, { autoClose: false });
      return errorMessage;
    }
  };
};

export const resetOrderState = (): AppThunk => async (dispatch) => {
  dispatch({
    type: RESET_ORDER_STATE,
  });
};

export const setPackageWithPost = (value: boolean): AppThunk => async (dispatch) => {
    dispatch({
        type: SET_PACKAGE_WITH_POST,
        payload: {value}
    })
}

export const getFullyBookedDates = (): AppThunk => async (dispatch) => {
  return OrderService.getFullyBookedDates().then(
    (response) => {
      dispatch({
        type: SET_FULLY_BOOKED_DATES,
        payload: {value: response},
      })
    }
  )
}

export const getPhotosList = (id): AppThunk => async (dispatch) => {
  return OrderService.getPhotosList(id).then(
    (response) => {
      dispatch({
        type: SET_CUSTOMER_DETAIL,
        payload: {value: response.data.data},
      })
    }
  )
}

export const getAppointmentDetail = (id): AppThunk => async (dispatch) => {
  return  OrderService.getAppointmentDetail(id).then(
    (response) => {
      dispatch({
        type: SET_APPOINTMENT_DETAIL,
        payload: {value: response.data.data},
      })
    }
  )
}

export const addUnselectPackage =
  (data:any): AppThunk =>
  async (dispatch) => {
    dispatch({
      type: ADD_UNSELECT_PACKAGE,
      payload: { data },
    });
    // toast.success(toTitleCase(cartItem.name + " Addon Removed from Cart Successfully"));
  };

export const clearUnselectPackage = (): AppThunk => async (dispatch) => {
  dispatch({type: CLEAR_UNSELECT_PACKAGE});
};


  export const updateCartItemPrice =
  (code:string,price:number): AppThunk =>
  async (dispatch) => {
    dispatch({
      type:UPDATE_CART_ITEM_PRICE,
      payload: { code, price },
    });
  };

  export const addAffiliateCredit = (credits: number): AppThunk => {
    return async (dispatch) => {
      try {
        dispatch({
          type: ADD_AFFILIATE_CREDIT,
          payload: { credits },
        });
        return Promise.resolve();
      } catch (error) {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        return Promise.reject();
      }
    }
  }
  export const getAffiliateCreditBalance = (customerId: number): AppThunk => {
    return async (dispatch) => {
      try {
        const availableCredits = await OrderService.getAffiliateCredits(customerId);
        dispatch({
          type: GET_AFFILIATE_CREDIT_BALANCE,
          payload: { availableCredits },
        });
        return Promise.resolve(availableCredits);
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
  }

  export const getAffiliateConfig = (): AppThunk => {
    return async (dispatch) => {
      try {
        const affiliateConfig = await OrderService.getAffiliateConfig();
        dispatch({
          type: GET_AFFILIATE_CONFIG,
          payload: { affiliateConfig },
        });
        return Promise.resolve(affiliateConfig);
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
  }

