import { FilterModel } from "../shared/model/FilterModel";
import { PaginationModel } from "../shared/model/Pagination";
import { AffiliateModel, AffiliatePublicModel } from "../admin/models/AffiliateModel";
import { AffiliateLinkModel } from "../shared/model/AffiliateLinkModel";
import { TemplateBindingModel } from "../shared/model/TemplateBindingModel";
import { LandingPageModel } from "../shared/model/LandingPageModel";
import { LandingPageBindingModel } from "../shared/model/LandingPageBindingModel";
import { LandingPageComponentBindingModel } from "../shared/model/LandingPageComponentBindingModel";
import { UpdateLandingPageBindingDTO } from "../shared/dto/updateLandingPageBinding.dto";
import { UpdateLandingPageComponentBindingDTO } from "../shared/dto/updateLandingPageComponentBinding.dto";
import { getURLFilename } from "../utils/TextFormat";
import axiosInstance from "./interceptors/axios";
import TokenService from "../api/token.service"
import { add, bind, update } from "lodash";
import { shortDate } from "../utils/DateFormat";
import { formatPhoneNumber } from "../utils/Validations";
import { LandingPageAssetType } from "../enums/landing-page-asset-type.enum";
import { AffiliateReferralModel } from "../admin/models/AffiliateReferralModel";
import { ChangePasswordModel } from "../client/model/ChangePassword";

const sendAffiliateCredits = async (
  sendingAffiliateId: number,
  receivingCustomerId: number,
  amount: number
): Promise<any> => {
  return axiosInstance.post(`/affiliate/${sendingAffiliateId}/send-credits`, {
    receivingCustomerId,
    amount
  });
}

const transferAffiliateCredits = async (
  sendingAffiliateId: number,
  receivingAffiliateId: number,
  amount: number
): Promise<any> => {
  return axiosInstance.post(`/affiliate/transfer-credits`, {
    sendingAffiliateId,
    receivingAffiliateId,
    amount
  });
}

const adjustAffiliateCredits = async (
  affiliateId: number,
  amount: number,
  description: string   
): Promise<any> => {
  return axiosInstance.post(`/affiliate/adjust-credits`, {
    affiliateId,
    amount,
    description
  });
}

const getAffiliateList = async (data: FilterModel) => {
  const { page, limit } = data.paginationDetails;
  const response = await axiosInstance.get("/affiliate", {
    params: { page, limit, name: data.searchParams, ...data.filterObj },
  });
  const affiliateList: any[] = response.data.data.list;
  const paginationDetails: PaginationModel = response.data.data._meta;
  const res_data = {
    affiliateList,
    paginationDetails,
  };
  return res_data;
};

const getAffiliateLinks = async () => {
  const response = await axiosInstance.get("/affiliate/links");
  if (response.data && response.data.data && response.data.data) {
     const affiliateLinkList: AffiliateLinkModel[] = response.data.data.map((affiliate: AffiliateModel) => ({
      affiliate_link: affiliate.affiliate_link,
      affiliate_pathname: getURLFilename(affiliate.affiliate_link),
      affiliate_id: affiliate.id,
      affiliate_name: affiliate.name,
    }));
    return affiliateLinkList;
  }
  return null;
}

const getAffiliateReferralList = async (affiliateId: number, data: FilterModel) => {
  const { page, limit } = data.paginationDetails;
  const response = await axiosInstance.get(`/affiliate/${affiliateId}/referrals`, {
    params: { page, limit, ...data.filterObj },
  });
  const affiliateReponse = await axiosInstance.get(`/affiliate/${affiliateId}`);
  const affiliate = affiliateReponse.data.data;
  const affiliateReferralList: any[] = response.data.data.list;
  const paginationDetails: PaginationModel = response.data.data._meta;
  const res_data = {
    affiliate,
    affiliateReferralList,
    paginationDetails,
  };
  return res_data;
}
const getAffiliateTransactionList = async (affiliateId: number, data: FilterModel) => {
  const { page, limit } = data.paginationDetails;
  const response = await axiosInstance.get(`/affiliate/${affiliateId}/transactions`, {
    params: { page, limit, ...data.filterObj },
  });
  const affiliateReponse = await axiosInstance.get(`/affiliate/${affiliateId}`);
  const affiliate = affiliateReponse.data.data;
  const affiliateTransactionList: any[] = response.data.data.list;
  const paginationDetails: PaginationModel = response.data.data._meta;
  const res_data = {
    affiliate,
    affiliateTransactionList,
    paginationDetails,
  };
  return res_data;
}
const getAffiliateConfig = async () => {
  const response = await axiosInstance.get('/affiliate/config');
  return response.data.data;
}

const getAffiliateById = async (id: number) => {
  const response = await axiosInstance.get(`/affiliate/${id}`);

  return response.data.data;
};
const getAffiliatePublicById = async (id: number) => {
  const response = await axiosInstance.get(`/affiliate/${id}/public`);

  return response.data.data;
};

const getLandingPages = async () => {
  const response = await axiosInstance.get(`/affiliate/landing-page`);
  return response.data.data;
} 

const getLandingPageList = async (data: FilterModel) => {
  const { page, limit } = data.paginationDetails;
  let params: any = { page, limit, name: data.searchParams };

  const response = await axiosInstance.get(`/affiliate/landing-page/list`, {
    params
  });
  return response.data.data;
} 

const getLandingPageAssets = async (affiliateId: number, assetType: LandingPageAssetType) => {
  const response = await axiosInstance.get(`/affiliate/${affiliateId}/landing-page-asset`, {
    params: {
      asset_type: assetType
    }
  });
  return response.data.data;
}

const getLandingPage = async (affiliateId: number) => {
  const response = await axiosInstance.get(`/affiliate/${affiliateId}/landing-page`);
  return response.data.data;
}

const getLandingPageById = async (id: number) => {
  const response = await axiosInstance.get(`/affiliate/landing-page/${id}`);
  return response.data.data;
}

const getLandingPageComponents = async (landingPageId: number) => {
  const response = await axiosInstance.get(`/affiliate/landing-page/${landingPageId}/components`);
  return response.data.data;
}

const getDefaultLandingPageBinding = async (name: string): Promise<LandingPageBindingModel> => {
  const response = await axiosInstance.get(`/affiliate/landing-page/${name}/binding`);
  return response.data.data;
}
    
const getTemplateBindings = async (affiliateId: number) => {
  const affiliate : AffiliatePublicModel = await getAffiliatePublicById(affiliateId);
  return {
    link: affiliate.affiliate_link,
    creation_date: shortDate(affiliate.created_at),
    name: affiliate.name,
    email: affiliate.email,
    phone:  formatPhoneNumber(affiliate.phone),
    referral_count: affiliate.referral_count,
    order_count: affiliate.order_count,
    market_name: affiliate.market?.name || "",
    headshot: affiliate.headshot || "",
    brokerage_logo: affiliate.brokerage_icon || "",
    brokerage_name: affiliate.brokerage_name || ""
  } as TemplateBindingModel;
}

const getAffiliateByCustomerId = async (id: number) => {
  const response = await axiosInstance.get(`/affiliate/customer/${id}`);

  return response.data.data;
};

const getAffiliateByBrokerageId = async (id: number) => {
  const response = await axiosInstance.get(`/affiliate/brokerage/${id}`);

  return response.data.data;
};

const getAffiliateByTitleCompanyId = async (id: number) => {
  const response = await axiosInstance.get(`/affiliate/title-company/${id}`);

  return response.data.data;
};

const createAffiliate = async (data: AffiliateModel) => {
  const {
    customer_id,
    customer,
    brokerage_id,
    brokerage,
    title_company_id,
    title_company,
    market_id,
    market,
    name,
    email,
    phone,
    affiliate_type,
    affiliate_status,
    affiliate_tier,
    credit_cap,
    affiliate_link,
    password,
    is_login_enabled,
    first_name,
    last_name,
  } = data;
  return axiosInstance.post(`/affiliate`, {
    market_id,
    market,
    name,
    email,
    phone,
    brokerage_id,
    brokerage,
    title_company_id,
    title_company,
    customer_id,
    customer,
    affiliate_type,
    affiliate_status,
    affiliate_tier,
    credit_cap,
    affiliate_link,
    password,
    is_login_enabled,
    first_name,
    last_name
  });
};

const updateLandingPageBinding = async (binding: UpdateLandingPageBindingDTO, affiliateId: number) => {
  return axiosInstance.put(
    `/affiliate/${affiliateId}/landing-page-binding`,{
      ...binding
    });
}

const updateLandingPageComponentBindings = async (bindings: UpdateLandingPageComponentBindingDTO[], affiliateId: number) => {
  return axiosInstance.put(
    `/affiliate/${affiliateId}/landing-page-component-bindings`,[
      ...bindings
    ]);
}

const bindLandingPage = async (affiliateId: number, landing_page_id: number) => {
  return axiosInstance.post(
    `/affiliate/${affiliateId}/landing-page-binding`, {},{
      params: {
        landing_page_id
      }
  });
}

const addLandingPage = async (landingPage: LandingPageModel) => {
  return axiosInstance.post(
    `/affiliate/landing-page`, {
      ...landingPage
    }
  );
}

const updateLandingPage = async (landingPage: LandingPageModel) => {
  return axiosInstance.put(
    `/affiliate/landing-page/${landingPage.id}`, {
      ...landingPage
    }
  );
}

const deleteLandingPage = async (id: Number) => {
  return axiosInstance.delete(
    `/affiliate/landing-page/${id}`
  );
}

const addLandingPageContent = async (landingPage: LandingPageModel) => {
  const baseUrl = "https://builder.io/api/v1";
  const url = `${baseUrl}/write/page`;
  const key = process.env.REACT_APP_BUILDER_IO_PRIVATE_API_KEY;
  const pageUrl = '/' + landingPage.name;
  const postData = {
    name: landingPage.name,
    data: {
      title: landingPage.title,
      description: landingPage.description,
    },
    query: [
        {
          "property": "urlPath",
          "operator": "is", 
          "value": pageUrl
        }
      ],  
    };
  return axiosInstance.post(url, postData, {
    headers: {
      Authorization: `Bearer ${key}`
    }
  });
}

const updateAffiliate = async (
  data: AffiliateModel,
  affiliateId: number
) => {
  const {
    customer_id,
    brokerage_id,
    brokerage_icon,
    title_company_id,
    title_company_icon,
    market_id,
    name,
    email,
    phone,
    affiliate_type,
    affiliate_status,
    affiliate_tier,
    credit_cap,
    affiliate_link,
    address,
    city,
    state,
    zipcode,
    first_name,
    last_name,
    is_login_enabled,
    password,
  } = data;
  return axiosInstance.put(
    `/affiliate/${affiliateId}`,
    {
    market_id,
    name,
    email,
    phone,
    brokerage_id,
    brokerage_icon,
    title_company_id,
    customer_id,
    title_company_icon,
    affiliate_type,
    affiliate_status,
    affiliate_tier,
    credit_cap,
    affiliate_link,
    address,
    city,
    state,
    zipcode,
    first_name,
    last_name,
    is_login_enabled,
    password,
  },
  {
  }
  );
};

const updateAffiliateReferral = async (
  data: AffiliateReferralModel,
  affiliateReferralId: number,
) => {
  const {
    affiliate_id,
  } = data;
  return axiosInstance.put(
    `/affiliate/referral/${affiliateReferralId}`,
    {
      affiliate_id,
    },
  );
};

const createAffiliateReferral = async (
  data: AffiliateReferralModel,
) => {
  const {
    affiliate_id,
    customer_id
  } = data;
  return axiosInstance.post(
    `/affiliate/referral`,
    {
      affiliate_id,
      customer_id
    },
  );
};

const deleteAffiliate = async (affiliateId: number) => {
  return axiosInstance.delete(`/affiliate/${affiliateId}`, {});
};

const deleteAffiliateReferral = async (affiliateReferralId: number) => {
  return axiosInstance.delete(`/affiliate/referral/${affiliateReferralId}`, {});
};
  
// update password
const updatePassword = async (data: ChangePasswordModel) => {
  const { old_password, new_password, user_name } = data;
  return axiosInstance.post(`/affiliate/update-password`, {
    old_password,
    new_password,
    user_name,
  });
};

const AffiliateService = {
    getAffiliateList,
    getAffiliateReferralList,
    getAffiliateTransactionList,
    getAffiliateLinks,
    getAffiliateConfig,
    getAffiliateById,
    getAffiliatePublicById,
    getDefaultLandingPageBinding,
    getTemplateBindings,
    getLandingPage,
    getLandingPageById,
    getLandingPageComponents,
    getLandingPages,
    getLandingPageList,
    getLandingPageAssets,
    getAffiliateByCustomerId,
    getAffiliateByBrokerageId,
    getAffiliateByTitleCompanyId,
    createAffiliate,
    updateAffiliate,
    createAffiliateReferral,
    updateAffiliateReferral,
    updateLandingPageBinding,
    updateLandingPageComponentBindings,
    bindLandingPage,
    addLandingPage,
    updateLandingPage,
    deleteLandingPage,
    addLandingPageContent,
    deleteAffiliate,
    deleteAffiliateReferral,
    sendAffiliateCredits,
    adjustAffiliateCredits,
    transferAffiliateCredits,
    updatePassword
};
export default AffiliateService;
