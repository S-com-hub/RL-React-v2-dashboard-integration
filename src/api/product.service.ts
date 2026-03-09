import { PackageDeleteVariantRequestModel } from "../admin/models/PackageDeleteVariantRequest";
import { PackageProductVariantRequestModel } from "../admin/models/PackageProductVariant";
import { ProductVariantRequestModel } from "../admin/models/ProductVariantRequest";
import { PlanRequestModel } from "../client/model/PlanRequestModel";
import { AddOnModel } from "../shared/model/AddOn";
import { FilterModel } from "../shared/model/FilterModel";
import { PackageModel } from "../shared/model/Package";
import { PaginationModel } from "../shared/model/Pagination";
import { packageModelFormat } from "../utils/PackageFormat";
import { productModelFormat } from "../utils/ProductFormat";
import { removeCommas } from "../utils/TextFormat";
import axiosInstance from "./interceptors/axios";
import axios from "axios";
// ADMIN PACKAGE
const VIMEO_ACCESS_TOKEN = "ed04e01a275fee90c6c4dd1cf9d76843";
// admin get Package
const getPackageListAdmin = async () => {
  const response = await axiosInstance.get(`/package/`);
  let packagelist = [];

  let plans: PackageModel[] = [];
  const packageArray = response.data.data[0] ? response.data.data[0] : [];
  for (let i = 0; i < packageArray.length; i++) {
    const { products } = packageArray[i].package_has_product;
    plans.push({
      id: packageArray[i].id,
      name: packageArray[i].name,
      code: packageArray[i].code,
      price: packageArray[i].price,
      category_id: packageArray[i].category_id,
      package_has_product: packageArray[i].package_has_product,
      // products: addonsList,
    });
  }

  return plans;
};

// add custom package to customer agent or general
const addPackage = async (data: PackageProductVariantRequestModel) => {
  const {
    code,
    name,
    category_id,
    price,
    customer_id,
    brokerage_id,
    parent_package_id,
    products,
    product_varients,
    web_position,
  } = data;

  const response = axiosInstance.post(`/package/`, {
    code,
    name,
    category_id,
    price,
    customer_id,
    brokerage_id,
    parent_package_id,
    products,
    product_varients,
    web_position,
  });
  return response;
};

// add product variant to package
const addProductVariantsToPackage = async (
  data: PackageProductVariantRequestModel
) => {
  const { package_id, product_varients, products } = data;

  const response = await axiosInstance.post(
    `/package/package-varient/${package_id}`,
    {
      product_varients,
      products,
    }
  );
  return response;
};

// edit product variant
const editProductVariantsToPackage = async (
  data: PackageProductVariantRequestModel
) => {
  const {
    package_id,
    products,
    product_varients,
    code,
    name,
    price,
    web_position,
  } = data;

  const response = await axiosInstance.put(`/package/${package_id}`, {
    product_varients,
    code,
    name,
    price,
    web_position,
  });

  return response;
};
// delete package product variant
const deletePackageProductVariant = async (
  data: PackageDeleteVariantRequestModel
) => {
  const { package_id, package_varient_id } = data;
  return axiosInstance
    .delete(`/package/package-varient/${package_id}`, {
      params: { package_varient_id },
    })
    .then(function (response) { })
    .catch(function (error) {
      // console.log(error);
    });
};
// delete package product variant
const deleteCustomPackage = async (package_id: number) => {
  return axiosInstance
    .delete(`/package/${package_id}`)
    .then(function (response) { })
    .catch(function (error) {
      // console.log(error);
    });
};

// CLIENT
//  getting plans list with against customer_id sqft , zip_code and discount_code
const getPackageList = async (data: PlanRequestModel) => {
  const {
    square_foot,
    zip_code,
    discount_code,
    brokerage_id,
    customer_id,
    search,
  } = data;
  let params: any = {
    squarefoot: square_foot,
    zip_code,
    discount_code,
    brokerage_id,
    customer_id,
    search,
  };
  const response = await axiosInstance.get("/package/", {
    params,
  });

  let plans: any = [];
  let package_mod: any;
  let packageList: any = response.data.data;

  if (packageList) {
    plans = packageModelFormat(packageList, data);
  }

  return plans;
};

// get sqft Ranges
const getSqftList = async () => {
  const response = await axiosInstance.get(`/product/squarefoot`);
  return response.data.data;
};

// get product_types
const getProductTypes = async () => {
  const response = await axiosInstance.get(`/product/product-type`);
  return response.data.data;
};

// PRODUCT
// get product list
const getProductList = async (data: FilterModel) => {
  const { page, limit } = data.paginationDetails;
  let params: any = { page, limit, name: data.searchParams };

  if (data.filterObj) {
    params = { ...data.filterObj, page, limit, name: data.searchParams };
  }
  const response = await axiosInstance.get("/product", {
    params,
  });
  const productsListResponse: any[] = response.data.data.list;
  const paginationDetails: PaginationModel = response.data.data._meta;

  const productsList = await productModelFormat(
    productsListResponse,
    data.filterObj
  );
  const res_data = {
    productsList,
    paginationDetails,
  };
  return res_data;
};

const getFeaturedProducts = async () => {
  const response = await axiosInstance.get("/product/product-featured");
  return response.data.data;
};

// get product varient list
const getProductVarientList = async (data: FilterModel) => {
  const { page, limit } = data.paginationDetails;
  const response = await axiosInstance.get("/product/product-varient", {
    params: { page, limit, search: data.searchParams, ...data.filterObj },
  });
  const productsVarientList: any[] = response.data.data.list;
  const paginationDetails: PaginationModel = response.data.data._meta;
  const res_data = {
    productsVarientList,
    paginationDetails,
  };
  return res_data;
};
const getProductVarientListV2 = async (data: FilterModel) => {
  const { page, limit } = data.paginationDetails;
  const response = await axiosInstance.get("/product/product-varient-v2", {
    params: { page, limit, search: data.searchParams, ...data.filterObj },
  });
  const productsVarientList: any[] = response.data.data.list;
  const paginationDetails: PaginationModel = response.data.data._meta;
  const res_data = {
    productsVarientList,
    paginationDetails,
  };
  return res_data;
};

const getProductVarientTimeList = async (data: FilterModel) => {
  const { page, limit } = data.paginationDetails;
  const response = await axiosInstance.get("/product/product-varient-time", {
    params: { page, limit, search: data.searchParams, ...data.filterObj },
  });
  const productsVarientTimeList: any[] = response.data.data.list;
  const paginationDetails: PaginationModel = response.data.data._meta;
  const res_data = {
    productsVarientTimeList,
    paginationDetails,
  };
  return res_data;
};

const getProductCountList = async (data: FilterModel) => {
  const { page, limit } = data.paginationDetails;
  const response = await axiosInstance.get("/product/product-count", {
    params: { page, limit, search: data.searchParams, ...data.filterObj },
  });
  const productsCountList: any[] = response.data.data.list;
  const paginationDetails: PaginationModel = response.data.data._meta;
  const res_data = {
    productsCountList,
    paginationDetails,
  };
  return res_data;
}

// get products by id
const getProductById = async (addOnId: number) => {
  const response = await axiosInstance.get(`/product/${addOnId}`, {});
  const {
    is_featured,
    distance_charge,
    id,
    code,
    name,
    price,
    description,
    more_information,
    nice_name,
    show_price,
    product_type,
    photographer_description,
    parent_product_id,
    parent_product,
    button_action,
    view_type,
    is_addon,
    product_videos,
    product_photos,
    is_wordpress_visible,
    only_on_card,
  } = response.data.data;

  let product: AddOnModel = {
    is_featured,
    id,
    code,
    name,
    price,
    description,
    product_type,
    more_information,
    nice_name,
    show_price,
    photographer_description,
    product_photos,
    product_videos,
    parent_product_id,
    button_action,
    view_type,
    parent_product,
    distance_charge,
    is_addon,
    is_wordpress_visible,
    only_on_card,
  };
  return product;
};

// get product varient against packageID and marketID
const getProductVariantsByPackageId = async (
  package_id: number,
  filter: FilterModel
) => {
  if (filter && filter.filterObj) {
    if (isNaN(filter.filterObj.discount_id)) {
      filter.filterObj.discount_id = 0;
    }
  }

  const { page, limit } = filter.paginationDetails;
  const response = await axiosInstance.get(
    `/package/package-varient/${package_id}`,
    {
      params: { page, limit, search: filter.searchParams, ...filter.filterObj },
    }
  );

  const productsList: any[] = response.data.data.list;
  const paginationDetails: PaginationModel = response.data.data._meta;
  const res_data = {
    productsList,
    paginationDetails,
  };
  return res_data;
};

type VariantType = "product-variant" | "time-variant";

const getProductVariantDataById = async (
  variantId: number,
  type: VariantType
): Promise<AddOnModel> => {
  const endpoint =
    type === "product-variant"
      ? `/product/product-varient/${variantId}`
      : `/product/time-varient/${variantId}`;

  const response = await axiosInstance.get(endpoint);
  const data = response.data.data;

  const {
    id,
    code,
    name,
    price,
    product_type,
    description,
    more_information,
    nice_name,
    show_price,
    photographer_description,
    product_photos,
    is_featured,
  } = data.product;

  const featuredStatus = data.product.is_featured === 1;

  const variantCommon = {
    market_id: data.market_id,
    squarefoot_id: data.squarefoot_id,
    per_photo: data.per_photo,
    flat_rate: data.flat_rate,
    status: data.status,
    package_id: data.package_id,
    id: data.id,
    product_id: data.product_id,
    service_time: data.service_time,
    price: data.price,
    squarefoot: data.squarefoot,
  };

  const product: AddOnModel = {
    is_featured: featuredStatus,
    id,
    code,
    name,
    price,
    description,
    more_information,
    product_type,
    market: data.market,
    nice_name,
    show_price,
    photographer_description,
    product_photos,
  };

  if (type === "product-variant") {
    product.product_variant_price = [variantCommon];
  } else {
    product.product_variant_time = [variantCommon];
  }

  return product;
};

const getProductCountDataById = async (variantId: number) => {
  const response = await axiosInstance.get(`/product/product-count/${variantId}`);
  const data = response.data.data;
  return data;
}

const getPackageById = async (package_id: number) => {
  const response = await axiosInstance.get(`/package/${package_id}`);
  return response;
};

// add product
const addAddon = async (data: AddOnModel) => {
  const {
    name,
    code,
    nice_name,
    price,
    description,
    addon_type_id,
    is_featured,
    show_price,
    photographer_description,
    more_information,
    is_addon,
    distance_charge,
    is_wordpress_visible,
    parent_product_id,
    button_action,
    view_type,
    // productVariant,
    only_on_card,
    // ex_url,
    // icon,
  } = data;

  const response = axiosInstance.post("/product", {
    name,
    code,
    nice_name,
    price,
    description,
    addon_type_id,
    is_featured,
    show_price,
    photographer_description,
    more_information,
    is_addon,
    parent_product_id,
    button_action,
    // ex_url,
    // icon,
    view_type,
    distance_charge,
    is_wordpress_visible,
    // productVariant,
    only_on_card,
  });
  return response;
};

// add product variant
const addProductVariantBase = async (type: VariantType, data: ProductVariantRequestModel) => {
  const endpoint =
    type === "product-variant"
      ? '/product/product-variant'
      : '/product/time-variant';
  const {
    product_id,
    squarefoot_id,
    squarefoot_time_id,
    package_id,
    market_id,
    per_photo,
    discountedPrice,
    service_time,
    price,
    flat_rate,
    time_flat_rate,
    time_per_photo
  } = data;

  return axiosInstance.post(endpoint, {
    product_id,
    squarefoot_id,
    squarefoot_time_id,
    package_id,
    market_id,
    per_photo,
    discountedPrice,
    service_time,
    price,
    flat_rate,
    time_flat_rate,
    time_per_photo
  });
};

const addProductCount = async (data: ProductVariantRequestModel) => {
  const {
    product_id,
    sqft_range_id,
    flat_rate,
    item_min,
    item_max,
  } = data;
  return axiosInstance.post('/product/product-count', {
    product_id,
    sqft_range_id,
    flat_rate,
    item_min,
    item_max,
  });
}

// edit product variant
const editProductVariantBase = async (
  type: VariantType,
  data: ProductVariantRequestModel,
  productVariantId: number
) => {
  const endpoint =
    type === "product-variant"
      ? `/product/product-variant/${productVariantId}`
      : `/product/time-variant/${productVariantId}`;
  const {
    product_id,
    squarefoot_id,
    package_id,
    market_id,
    per_photo,
    discountedPrice,
    price,
    service_time,
    flat_rate
  } = data;

  const payload: Record<string, any> = {
    product_id,
    squarefoot_id,
    package_id,
    market_id,
    per_photo,
    discountedPrice,
    price,
    service_time,
    flat_rate
  };
  return axiosInstance.put(endpoint, payload);
};

const editProductCount = async (data: ProductVariantRequestModel, productVariantId: number) => {
  const {
    product_id,
    sqft_range_id,
    item_max,
    item_min,
    flat_rate
  } = data;

  const payload: Record<string, any> = {
    product_id,
    sqft_range_id,
    item_max,
    item_min,
    flat_rate
  };
  return axiosInstance.put(`/product/product-count/${productVariantId}`, payload);
}
// edit product
const editProduct = async (data: AddOnModel, addOnId: number) => {
  const {
    name,
    code,
    nice_name,
    price,
    description,
    addon_type_id,
    is_featured,
    show_price,
    photographer_description,
    more_information,
    parent_product_id,
    button_action,
    is_addon,
    // ex_url,
    // icon,
    view_type,
    distance_charge,
    is_wordpress_visible,
    only_on_card,
  } = data;

  return axiosInstance.put(`/product/${addOnId}`, {
    name,
    code,
    nice_name,
    price,
    description,
    addon_type_id,
    is_featured: Number(is_featured),
    distance_charge: Number(distance_charge),
    is_wordpress_visible: Number(is_wordpress_visible),
    show_price,
    photographer_description,
    more_information,
    is_addon,
    parent_product_id,
    button_action,
    view_type,
    only_on_card,
    // ex_url,
    // icon,
  });
};

// delete product
const deleteProduct = async (addOnId: number) => {
  return axiosInstance.delete(`/product/${addOnId}`);
};

const deleteFeaturedImage = async (data: any) => {
  return axiosInstance.delete(`product/product-photos`, {
    data: { product_phot_ids: data },
  });
};
const deleteFeaturedVideo = async (data: any) => {
  return axiosInstance.delete(`product/product-videos`, {
    data: { product_video_ids: data },
  });
};

// delete product variant
const deleteProductVarient = async (productVariantId: number) => {
  return axiosInstance.delete(`/product/product-variant/${productVariantId}`);
};

const deleteProductVarientTime = async (productVariantId: number) => {
  return axiosInstance.delete(`/product/time-variant/${productVariantId}`);
};
const deleteProductCount = async (productVariantId: number) => {
  return axiosInstance.delete(`/product/product-count/${productVariantId}`);
};

var instance = axios.create();
delete instance.defaults.headers.common["Authorization"];

const AuthStr = "Bearer " + VIMEO_ACCESS_TOKEN;

const getVideoDetailsByID = async (id: number) => {
  const response = await axiosInstance.post(`/file/vimeo-details`, {
    video_id: id,
  });
  return response.data.data;
};

const ProductService = {
  getProductList,
  getPackageById,
  deleteProductVarient,
  deleteProductVarientTime,
  deleteProductCount,
  getProductTypes,
  getPackageListAdmin,
  getPackageList,
  addAddon,
  deleteFeaturedVideo,
  getSqftList,
  addProductVariantBase,
  addProductCount,
  getProductById,
  editProduct,
  deleteProduct,
  getProductVarientList,
  getProductVarientListV2,
  getProductVarientTimeList,
  getProductCountList,
  getProductVariantDataById,
  getProductCountDataById,
  getFeaturedProducts,
  getProductVariantsByPackageId,
  editProductVariantBase,
  editProductCount,
  addProductVariantsToPackage,
  deletePackageProductVariant,
  editProductVariantsToPackage,
  addPackage,
  deleteFeaturedImage,
  deleteCustomPackage,
  getVideoDetailsByID,
};
export default ProductService;
