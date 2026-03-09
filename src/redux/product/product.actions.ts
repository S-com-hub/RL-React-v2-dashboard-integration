// store
import { AppThunk } from "../store";
import {
  ADD_PRODUCT,
  ADD_PRODUCT_COUNT,
  ADD_PRODUCT_VARIANT,
  ADD_PRODUCT_VARIANT_TIME,
  DELETE_FEATURED_IMAGE,
  DELETE_FEATURED_VIDEO,
  DELETE_PRODUCT,
  DELETE_PRODUCT_COUNT,
  DELETE_PRODUCT_VARIANT,
  DELETE_PRODUCT_VARIANT_TIME,
  EDIT_PRODUCT,
  EDIT_PRODUCT_COUNT,
  EDIT_PRODUCT_VARIANT,
  EDIT_PRODUCT_VARIANT_TIME,
  FETCH_FEATURED_PRODUCTS,
  FETCH_PRODUCT_TYPES,
  FETCH_SQFT_RANGES,
  GET_PRODUCT_LIST,
  GET_PRODUCT_VARIANT_LIST,
  RESET_PRODUCT_STATE,
  RESET_PRODUCT_VARIANT_STATE,
  SELECTED_PRODUCT,
  SELECTED_PRODUCT_COUNT,
  SELECTED_PRODUCT_VARIANT,
  SELECTED_PRODUCT_VARIANT_TIME,
  SERVICE_TYPE_UPDATED,
  UPLOAD_FEATURED_IMAGE_ARRAY,
  UPLOAD_FEATURED_VIDEO_ARRAY,
} from "./product.types";

// services
import ProductService from "../../api/product.service";
// util
import { toTitleCase } from "../../utils/TitleCase";
// models and toaster
import { AddOnModel } from "../../shared/model/AddOn";
import { FilterModel } from "../../shared/model/FilterModel";

import { toast } from "react-toastify";
import { FeaturedImageArrayModel } from "../../admin/models/FeaturedImageItem";
import UploadService from "../../api/upload.service";
import { VideoUploadRequest } from "../../client/model/VideoUploadRequest";

//get product list
export const getProductList =
  (data: FilterModel): AppThunk =>
    async (dispatch) => {
      return ProductService.getProductList(data).then(
        (response) => {
          dispatch({
            type: GET_PRODUCT_LIST,
            payload: {
              productData: response.productsList,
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

// get product det by id
export const getProductById =
  (id: number): AppThunk =>
    async (dispatch) => {
      return ProductService.getProductById(id).then(
        (response) => {
          dispatch({
            type: SELECTED_PRODUCT,
            payload: { selectedProduct: response },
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

export const addProduct = (data: AddOnModel): AppThunk => {
  return async (dispatch) => {
    try {
      const response = await ProductService.addAddon(data);
      if (response.status === 200 || response.status === 201) {
        const product = response.data.data;
        dispatch({
          type: ADD_PRODUCT,
          payload: { productData: product },
        });
        return product.id;
      } else {
        const message =
          (response.data && response.data.message) ||
          "Product creation failed. Please try again.";
        const errorMessage = toTitleCase(message);
        throw errorMessage; // Throw an error for the error case
      }
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        "An error occurred during product creation.";
      const errorMessage = toTitleCase(message);
      throw errorMessage; // Throw an error for the error case
    }
  };
};

export const editProduct = (
  data: AddOnModel,
  productId: number
): AppThunk => {
  return async (dispatch) => {
    try {
      const response = await ProductService.editProduct(
        data,
        productId
      );
      if (response.status === 200 || response.status === 201) {
        dispatch({
          type: EDIT_PRODUCT,
        });
      } else {
        const message =
          (response.data && response.data.message) ||
          "Product update failed. Please try again.";
        const errorMessage = toTitleCase(message);
        throw errorMessage; // Throw an error for the error case
      }
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        "An error occurred during product updating.";
      const errorMessage = toTitleCase(message);
      throw errorMessage; // Throw an error for the error case
    }
  };
};

export const editServiceType =
  (data: AddOnModel, id: number): AppThunk =>
    async (dispatch) => {
      return ProductService.editProduct(data, id).then(
        (response) => {
          dispatch({
            type: SERVICE_TYPE_UPDATED,
          });

          // toast.success(toTitleCase(data.name + " have successfully edited ...!"));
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

export const deleteProduct = (productId: number): AppThunk => {
  return async (dispatch) => {
    try {
      const response = await ProductService.deleteProduct(
        productId
      );
      if (response.status === 200 || response.status === 201) {
        dispatch({
          type: DELETE_PRODUCT,
          payload: { productId: productId },
        });
      } else {
        const message =
          (response.data && response.data.message) ||
          "Product delete failed. Please try again.";
        const errorMessage = toTitleCase(message);
        throw errorMessage; // Throw an error for the error case
      }
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        "An error occurred during product deletion.";
      const errorMessage = toTitleCase(message);
      throw errorMessage; // Throw an error for the error case
    }
  };
};

// get featured service
export const getFeaturedProduct = (): AppThunk => async (dispatch) => {
  return ProductService.getFeaturedProducts().then(
    (response) => {
      dispatch({
        type: FETCH_FEATURED_PRODUCTS,
        payload: { featuredServices: response },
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

export const deleteFeatureImage =
  (product_phot_ids: number[]): AppThunk =>
    async (dispatch) => {
      return ProductService.deleteFeaturedImage(product_phot_ids).then(
        (response) => {
          dispatch({
            type: DELETE_FEATURED_IMAGE,
            payload: { photo_id: product_phot_ids[0] },
          });
          toast.success(toTitleCase("Featured Image Deleted Successfully"));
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
export const deleteFeatureVideo =
  (product_video_ids: number[]): AppThunk =>
    async (dispatch) => {
      return ProductService.deleteFeaturedVideo(product_video_ids).then(
        (response) => {
          dispatch({
            type: DELETE_FEATURED_VIDEO,
            payload: { track_id: product_video_ids[0] },
          });
          toast.success(toTitleCase("video deleted successfully"));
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

export const uploadFeaturedImageArr =
  (data: FeaturedImageArrayModel): AppThunk =>
    async (dispatch) => {
      return UploadService.uploadFeaturedImageArr(data).then(
        (response) => {
          dispatch({
            type: UPLOAD_FEATURED_IMAGE_ARRAY,
          });
          // toast.success(toTitleCase(" Image Uploaded Successfully "));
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
export const uploadProductVideos =
  (data: VideoUploadRequest): AppThunk =>
    async (dispatch) => {
      return UploadService.addProductVideo(data).then(
        (response) => {
          if ((response && response.status === 200) || response.status === 201) {
            dispatch({
              type: UPLOAD_FEATURED_VIDEO_ARRAY,
              payload: { videos: response.data.data.product_videos },
            });

            toast.success(toTitleCase(" Videos Uploaded Successfully "));
            return Promise.resolve();
          }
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

//  fall_back
export const resetProductState =
  (): AppThunk =>
    async (dispatch) => {
      dispatch({
        type: RESET_PRODUCT_STATE,
      });

    };

//get productVariant list
export const getProductVariantList =
  (data: FilterModel): AppThunk =>
    async (dispatch) => {
      return ProductService.getProductVarientList(data).then(
        (response) => {
          dispatch({
            type: GET_PRODUCT_VARIANT_LIST,
            payload: {
              productVariantData: response.productsVarientList,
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

// get productVariant det by id
export const getProductVariantById =
  (id: number): AppThunk =>
    async (dispatch) => {
      return ProductService.getProductVariantDataById(id, "product-variant").then(
        (response) => {
          dispatch({
            type: SELECTED_PRODUCT_VARIANT,
            payload: { selectedProductVariant: response },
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

export const getProductVariantTimeById =
  (id: number): AppThunk =>
    async (dispatch) => {
      return ProductService.getProductVariantDataById(id, "time-variant").then(
        (response) => {
          dispatch({
            type: SELECTED_PRODUCT_VARIANT_TIME,
            payload: { selectedProductVariant: response },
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
export const getProductCountById =
  (id: number): AppThunk =>
    async (dispatch) => {
      return ProductService.getProductCountDataById(id).then(
        (response) => {
          dispatch({
            type: SELECTED_PRODUCT_COUNT,
            payload: { selectedProductCount: response },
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

export const addProductVariant = (data: AddOnModel): AppThunk => {
  return async (dispatch) => {
    try {
      const response = await ProductService.addProductVariantBase('product-variant', data);

      if (response.status === 200 || response.status === 201) {
        dispatch({
          type: ADD_PRODUCT_VARIANT,
          payload: { productVariantData: response.data.data },
        });
      } else {
        const message =
          (response.data && response.data.message) ||
          "ProductVariant creation failed. Please try again.";
        const errorMessage = toTitleCase(message);
        throw errorMessage; // Throw an error for the error case
      }
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        "An error occurred during productVariant creation.";
      const errorMessage = toTitleCase(message);
      throw errorMessage; // Throw an error for the error case
    }
  };
};
export const addProductTimeVariant = (data: AddOnModel): AppThunk => {
  return async (dispatch) => {
    try {
      const response = await ProductService.addProductVariantBase('time-variant', data);

      if (response.status === 200 || response.status === 201) {
        dispatch({
          type: ADD_PRODUCT_VARIANT_TIME,
          payload: { productVariantData: response.data.data },
        });
      } else {
        const message =
          (response.data && response.data.message) ||
          "ProductVariant creation failed. Please try again.";
        const errorMessage = toTitleCase(message);
        throw errorMessage; // Throw an error for the error case
      }
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        "An error occurred during productVariant creation.";
      const errorMessage = toTitleCase(message);
      throw errorMessage; // Throw an error for the error case
    }
  };
};
export const addProductCount = (data: AddOnModel): AppThunk => {
  return async (dispatch) => {
    try {
      const response = await ProductService.addProductCount(data);

      if (response.status === 200 || response.status === 201) {
        dispatch({
          type: ADD_PRODUCT_COUNT,
          payload: { productCountData: response.data.data },
        });
      } else {
        const message =
          (response.data && response.data.message) ||
          "Product Count creation failed. Please try again.";
        const errorMessage = toTitleCase(message);
        throw errorMessage; // Throw an error for the error case
      }
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        "An error occurred during product count creation.";
      const errorMessage = toTitleCase(message);
      throw errorMessage; // Throw an error for the error case
    }
  };
};
export const editProductVariant = (
  data: AddOnModel,
  productVariantId: number
): AppThunk => {
  return async (dispatch) => {
    try {
      const response = await ProductService.editProductVariantBase(
        "product-variant",
        data,
        productVariantId
      );
      if (response.status === 200 || response.status === 201) {
        dispatch({
          type: EDIT_PRODUCT_VARIANT,
        });
      } else {
        const message =
          (response.data && response.data.message) ||
          "ProductVariant update failed. Please try again.";
        const errorMessage = toTitleCase(message);
        throw errorMessage; // Throw an error for the error case
      }
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        "An error occurred during productVariant updating.";
      const errorMessage = toTitleCase(message);
      throw errorMessage; // Throw an error for the error case
    }
  };
};
export const editProductCount = (
  data: AddOnModel,
  productVariantId: number
): AppThunk => {
  return async (dispatch) => {
    try {
      const response = await ProductService.editProductCount(
        data,
        productVariantId
      );
      if (response.status === 200 || response.status === 201) {
        dispatch({
          type: EDIT_PRODUCT_COUNT,
        });
      } else {
        const message =
          (response.data && response.data.message) ||
          "Product Count update failed. Please try again.";
        const errorMessage = toTitleCase(message);
        throw errorMessage; // Throw an error for the error case
      }
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        "An error occurred during product Count updating.";
      const errorMessage = toTitleCase(message);
      throw errorMessage; // Throw an error for the error case
    }
  };
};
export const editProductVariantTime = (
  data: AddOnModel,
  productVariantId: number
): AppThunk => {
  return async (dispatch) => {
    try {
      const response = await ProductService.editProductVariantBase(
        "time-variant",
        data,
        productVariantId
      );
      if (response.status === 200 || response.status === 201) {
        dispatch({
          type: EDIT_PRODUCT_VARIANT_TIME,
        });
      } else {
        const message =
          (response.data && response.data.message) ||
          "ProductVariant update failed. Please try again.";
        const errorMessage = toTitleCase(message);
        throw errorMessage; // Throw an error for the error case
      }
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        "An error occurred during productVariant updating.";
      const errorMessage = toTitleCase(message);
      throw errorMessage; // Throw an error for the error case
    }
  };
};

export const deleteProductVariant = (productVariantId: number): AppThunk => {
  return async (dispatch) => {
    try {
      const response = await ProductService.deleteProductVarient(
        productVariantId
      );
      if (response.status === 200 || response.status === 201) {
        dispatch({
          type: DELETE_PRODUCT_VARIANT,
          payload: { productVariantId: productVariantId },
        });
      } else {
        const message =
          (response.data && response.data.message) ||
          "ProductVariant delete failed. Please try again.";
        const errorMessage = toTitleCase(message);
        throw errorMessage; // Throw an error for the error case
      }
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        "An error occurred during productVariant deletion.";
      const errorMessage = toTitleCase(message);
      throw errorMessage; // Throw an error for the error case
    }
  };
};

export const deleteProductVariantTime = (productVariantId: number): AppThunk => {
  return async (dispatch) => {
    try {
      const response = await ProductService.deleteProductVarientTime(
        productVariantId
      );
      if (response.status === 200 || response.status === 201) {
        dispatch({
          type: DELETE_PRODUCT_VARIANT_TIME,
          payload: { productVariantId: productVariantId },
        });
      } else {
        const message =
          (response.data && response.data.message) ||
          "ProductVariant delete failed. Please try again.";
        const errorMessage = toTitleCase(message);
        throw errorMessage; // Throw an error for the error case
      }
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        "An error occurred during productVariant deletion.";
      const errorMessage = toTitleCase(message);
      throw errorMessage; // Throw an error for the error case
    }
  };
};

export const deleteProductCount = (productVariantId: number): AppThunk => {
  return async (dispatch) => {
    try {
      const response = await ProductService.deleteProductCount(
        productVariantId
      );
      if (response.status === 200 || response.status === 201) {
        dispatch({
          type: DELETE_PRODUCT_COUNT,
          payload: { productVariantId: productVariantId },
        });
      } else {
        const message =
          (response.data && response.data.message) ||
          "Product Count delete failed. Please try again.";
        const errorMessage = toTitleCase(message);
        throw errorMessage; // Throw an error for the error case
      }
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        "An error occurred during product Count deletion.";
      const errorMessage = toTitleCase(message);
      throw errorMessage; // Throw an error for the error case
    }
  };
};

//  fall_back
export const resetProductVariantState =
  (): AppThunk =>
    async (dispatch) => {
      dispatch({
        type: RESET_PRODUCT_VARIANT_STATE,
      });

    };

// get all sqft list
export const getSqftList = (): AppThunk => async (dispatch) => {
  return ProductService.getSqftList().then(
    (response: any) => {
      dispatch({
        type: FETCH_SQFT_RANGES,
        payload: { sqftList: response },
      });
      // toast.success(toTitleCase("Sqft list fetched successfully...!"));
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

export const getProductTypes = (): AppThunk => async (dispatch) => {
  return ProductService.getProductTypes().then(
    (response: any) => {
      dispatch({
        type: FETCH_PRODUCT_TYPES,
        payload: {
          productTypes: response,
        },
      });
      // toast.success(toTitleCase("Addons fetched successfully...!"));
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