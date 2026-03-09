import { FeaturedImageArrayModel } from "../admin/models/FeaturedImageItem";
import { VideoUploadRequest } from "../client/model/VideoUploadRequest";
import axiosInstance from "./interceptors/axios";

// upload image
const uploadLogo = async (formData: FormData) => {
  const response = await axiosInstance.post("/user/customer/logo", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data.data.file_url_slug;
};
// upload image
const uploadHeadshot = async (formData: FormData) => {
  const response = await axiosInstance.post(
    "/user/customer/headshot",
    formData,
    {
      headers: {
        "Content-Type": " multipart/form-data",
      },
    }
  );
  return response.data.data.file_url_slug;
};

const uploadMarketingAltHeadshot = async (formData: FormData) => {
  const response = await axiosInstance.post(
    "/user/customer/marketing_alt/headshot",
    formData,
    {
      headers: {
        "Content-Type": " multipart/form-data",
      }
    }
  );
  return response.data.data.file_url_slug;
}
// upload admin profile
const uploadAdminHeadshot = async (file: any) => {
  const blob = await fetch(file).then((res) => res.blob());

  let formData = new FormData();
  formData.append("image", blob);

  const response = await axiosInstance.post(
    "/admin/profile-image",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
  return response.data.data.image_url.Location;
};
// upload brokerage icon
const uploadBrokerageIcon = async (formData: FormData) => {
  const response = await axiosInstance.post("/user/brokerage/logo", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data.data.file_url_slug;
};
// upload titleCompany icon
const uploadTitleCompanyIcon = async (formData: FormData) => {
  const response = await axiosInstance.post(
    "/user/title-company/logo",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
  return response.data.data.file_url_slug;
};

const uploadFeaturedImage = async (file: any) => {
  const blob = await fetch(file).then((res) => res.blob());

  let formData = new FormData();
  formData.append("image", blob);

  const response = await axiosInstance.post("/product/photo", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data.data.image_url;
};

const uploadLandingPageImageAsset = async (affiliateId: number, file: any, name: string, title: string) => {
  const blob = await fetch(file).then((res) => res.blob());

  let formData = new FormData();
  formData.append("image", blob);

  const response = await axiosInstance.post(`/affiliate/${affiliateId}/landing-page-asset`, formData, {
    params: {
      asset_type: "image",
      name: name,
      title: title,
    },
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data.data;
};

const uploadLandingPageVideoAsset = async (affiliateId: number, file: any, name: string, title: string) => {
//  const blob = await fetch(file).then((res) => res.blob());

  let formData = new FormData();
  formData.append("video", file);

  const response = await axiosInstance.post(`/affiliate/${affiliateId}/landing-page-asset/video`, formData, {
    params: {
      asset_type: "video",
      name: name,
      title: title,
    },
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data.data;
};

const uploadFeaturedImageArr = async (data: FeaturedImageArrayModel) => {
  const { product_id, product_photos } = data;

  const response = await axiosInstance.post("/product/product-photos", {
    product_id,
    product_photos,
  });
  return response;
};

const addProductVideo = async (data: VideoUploadRequest) => {
  const { product_id, product_video } = data;
  const response = await axiosInstance.post("product/product-videos", {
    product_id,
    product_video,
  });
  return response;
};

const uploadProductVideo = async (file: any) => {
  let formData = new FormData();
  formData.append("video", file);

  const response = await axiosInstance.post("/product/video", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data.data.video_url.Location;
};

const uploadMLSFile = async (file) => {
  let formData = new FormData();
  formData.append("file", file);

  try {
    const response = await axiosInstance.post("/file", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response;
  } catch (error) {
    console.error("Error uploading MLS file:", error);
    throw error;
  }
};

const UploadService = {

  uploadLogo,
  uploadHeadshot,
  uploadAdminHeadshot,
  uploadProductVideo,
  addProductVideo,
  uploadFeaturedImageArr,
  uploadFeaturedImage,
  uploadLandingPageImageAsset,
  uploadLandingPageVideoAsset,
  uploadBrokerageIcon,
  uploadTitleCompanyIcon,
  uploadMLSFile,
  uploadMarketingAltHeadshot
};
export default UploadService;
