import { AffiliateConfig, defaultAffiliateConfig } from "../../../constants/affiliate.constant";
import React, { Dispatch, useState } from "react";
import { useLocation, useNavigate, NavigateOptions } from "react-router-dom";
// hook-forms
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { AffiliateForm, AffiliateSchema } from "./AffiliateSchema";
// redux
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import {
  getAffiliateById,
  resetAffiliateState,
  updateAffiliate,
  createAffiliate,
} from "../../../redux/affiliate/affiliate.actions";
import { 
  selectAffiliateById,
  getAffiliateConfig
} from "../../../redux/affiliate/affiliate.selectors";
// utils
import { formatName } from "../../../utils/Split";
import {
  addUnderscore, invImageURL,
  makeUpperCaseAfterCommas,
  numsOnly,
  removeUnderscore,
  phoneNumberRawFormat,
  makeValidName
} from "../../../utils/TextFormat";
// enums
import { AffiliateType } from '../../../enums/affiliate-type.enum';
import { AffiliateStatus } from '../../../enums/affiliate-status.enum';
import { AffiliateTier } from '../../../enums/affiliate-tier.enum';

import { transformEnumToOption, transformNameAndIdToOption } from "../../../utils/DropdownOptions";
import { formatPhoneNumber } from "../../../utils/Validations";
import { toTitleCase } from "../../../utils/TitleCase";
// model
import { AffiliateModel } from "../../models/AffiliateModel";
import { MarketModel } from "../../../shared/model/Market";
// ui
import Spinner from "../../../shared/components/Spinner/Spinner";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import CustomButton from "../../../shared/components/Button/CustomButton";
import Title from "../../../shared/components/Title/Title";
import AffiliateList from "./AffiliateList";
import { FormInputNumber } from "../../../shared/components/FormComponents/FormInputNumber";
import { FormInputText } from "../../../shared/components/FormComponents/FormInputText";
import { FormInputSwitch } from "../../../shared/components/FormComponents/FormInputSwitch";
import { FormInputDropdown } from "../../../shared/components/FormComponents/FormInputDropdown";
import { FormInputRadio } from "../../../shared/components/FormComponents/FormInputRadio";
import { FormInputCheckbox } from "../../../shared/components/FormComponents/FormInputCheckbox";
import { FormInputAsyncSelect } from "../../../shared/components/FormComponents/FormInputAsyncSelect";
import { Row, Col, ButtonGroup, Form, Modal, ListGroup } from "react-bootstrap";
// icons
import { Eye, EyeSlash, PencilFill, X } from "react-bootstrap-icons";
import { toast } from "react-toastify";

interface AffiliateProps { }

const Affiliate: React.FunctionComponent<AffiliateProps> = () => {
  // navigate
  let navigate = useNavigate();
  const location = useLocation();
  const [isEdit, setIsEdit] = React.useState<boolean>();
  const [password, setPassword] = React.useState<string>("password");
  const [isLoginEnabled, setIsLoginEnabled] = React.useState<boolean>(false);

  // store
  const dispatch: Dispatch<any> = useDispatch();

  const selectedAffiliate: AffiliateModel = useSelector(selectAffiliateById);

  const affiliateConfig: AffiliateConfig = useSelector(getAffiliateConfig);

  const marketList: MarketModel[] = useSelector(
    (state: RootState) => state.market.marketList
  );

  // hook-forms
  const methods = useForm<AffiliateForm>({
    resolver: yupResolver(AffiliateSchema()),
  });
  const { handleSubmit, control, reset, setValue, getValues, watch } = methods;

  const affiliatePhone = useWatch({
    control,
    name: "phone",
  });

  React.useEffect(() => {
    if (affiliatePhone && affiliatePhone.length > 0) {
      let formattedPhone = formatPhoneNumber(affiliatePhone);
      setValue("phone", formattedPhone);
    }
  }, [affiliatePhone]);

  const pathIndex = location.pathname.split("/").pop();
  // page rendered and data loaded
  const [pageDataLoaded, setPageDataLoaded] = React.useState<boolean>(false);

  const [marketOptions, setMarketOptions] = React.useState<any>([]);
  const [marketId, setMarket] = React.useState();
  const [brokerage, setBrokerage] = React.useState();
  const [customer, setCustomer] = React.useState();
  const [customer_id, setCustomerId] = React.useState();
  const [titleCompany, setTitleCompany] = React.useState();
  const [affiliateType, setAffiliateType] = React.useState();
  const [affiliateStatus, setAffiliateStatus] = React.useState();
  const [affiliateTier, setAffiliateTier] = React.useState();
  const [affiliateLink, setAffiliateLink] = React.useState();
  const [initialAffiliateLink, setInitialAffiliateLink] = React.useState();
  const togglePassword = () => {
    setPassword(password === "password" ? "text" : "password");
  };

  //  auto-complete toggling
  const [showAutoComplete, setShowAutocomplete] = React.useState(false);
  const toggleAutocomplete = React.useCallback(() => {
    setShowAutocomplete((v) => !v);
  }, []);

  const setInitialAffiliateState = (getDataFn) => {
    if (+pathIndex > 0) {
      setIsEdit(true);
      getDataFn();
      setPageDataLoaded(true);
    } else {
      setIsEdit(false);
      setShowAutocomplete(true);
      setPageDataLoaded(true);
    }
  };

  React.useEffect(() => {
    handleAffiliateNotEdit();
    setInitialAffiliateState(() => {
      dispatch(getAffiliateById(+pathIndex));
    });
  }, [location.pathname]);


  React.useEffect(() => {
    if (isEdit && selectedAffiliate) {
      handleAffiliateEdit(selectedAffiliate);
    }
  }, [selectedAffiliate, isEdit]);

  const handleAffiliateNotEdit = () => {
    setAffiliateType(AffiliateType.other as any);
    setAffiliateTier(AffiliateTier.normal as any);
    setAffiliateStatus(AffiliateStatus.active as any);
    setValue("affiliate_type", AffiliateType.other);
    setValue("affiliate_status", AffiliateStatus.active);
    setValue("affiliate_tier", AffiliateTier.normal);
  };

  const handleAffiliateEdit = (selectedAffiliate) => {
    setAffiliateType(selectedAffiliate.affiliate_type as any);
    setAffiliateTier(selectedAffiliate.affiliate_tier as any);
    setAffiliateStatus(selectedAffiliate.affiliate_status as any);
    setMarket(selectedAffiliate.market?.id);
    setValue("market_id", selectedAffiliate.market?.id);
    setBrokerage(selectedAffiliate.brokerage);
    setValue("brokerage_id", selectedAffiliate.brokerage?.id);
    setValue("brokerage", {
      value: selectedAffiliate.brokerage?.id,
      label: selectedAffiliate.brokerage?.name,
    });
    setValue("customer_id", selectedAffiliate.customer?.id);
    setValue("customer", {
      value: selectedAffiliate.customer?.id,
      label: getCustomerLabel(selectedAffiliate.customer),
    });
    setCustomerId(selectedAffiliate.customer?.id);
    setCustomer(selectedAffiliate.customer);
    setValue("title_company_id", selectedAffiliate.title_company?.id);
    setValue("title_company", {
      value: selectedAffiliate.title_company?.id,
      label: selectedAffiliate.title_company?.name,
    });
    setTitleCompany(selectedAffiliate.title_company);
    setValue("name", selectedAffiliate.name);
    setValue("first_name", selectedAffiliate.first_name);
    setValue("last_name", selectedAffiliate.last_name);
    setValue("email", selectedAffiliate.email);
    setValue("phone", formatPhoneNumber(selectedAffiliate.phone));
    setValue("affiliate_type", selectedAffiliate.affiliate_type);
    setValue("affiliate_status", selectedAffiliate.affiliate_status);
    setValue("affiliate_tier", selectedAffiliate.affiliate_tier);
    setValue("affiliate_link", selectedAffiliate.affiliate_link);
    setValue("is_login_enabled", selectedAffiliate.is_login_enabled);
    setIsLoginEnabled(selectedAffiliate.is_login_enabled);
    setValue("password", selectedAffiliate.password);
    setAffiliateLink(selectedAffiliate.affiliate_link);
    setInitialAffiliateLink(selectedAffiliate.affiliate_link);
  };

  const handleToggleIsLoginEnabled = (checked: boolean) => {
    setIsLoginEnabled(checked);
  };

  // market dropdown
  React.useEffect(() => {
    if (marketList) {
      const marketOptionsDropDown = transformNameAndIdToOption(marketList);
      setMarketOptions(marketOptionsDropDown);
    }
  }, [marketList]);

  const canGenerateLink = () => {
    if (affiliateType === AffiliateType.other || affiliateType === AffiliateType.title_company_rep) {
      return getValues("first_name") && getValues("last_name") && marketId;
    } else {
      return getValues("name") && marketId;
    }
  }

  const handleGenerateLink = async () => {
    const name = affiliateType == AffiliateType.other || affiliateType == AffiliateType.title_company_rep ? getValues("first_name") + " " + getValues("last_name") : getValues("name");
    const affiliateLink = `${affiliateConfig.baseUrl}/${makeValidName(name)}`;
    setValue("affiliate_link", affiliateLink);
  }
  const handleMarketChange = async (e: any) => {
    setMarket(e.target.value);
  };

  const getCustomerLabel = (customer: any) => {
    if (customer) {
      return `${customer.first_name || ""} ${customer.last_name || ""} (#${customer.id || ""})`;
    }
    return '';
  } 

  const handleCustomerChange = async (e: any) => {
    setCustomerId(e.value);
    setValue('name', e.data?.first_name + " " + e.data?.last_name);
    setValue('email', e.data?.email);
    setValue('phone', e.data?.phone);
    setValue('customer_id', e.value);
    setValue('customer', {
      value: e.value,
      label: getCustomerLabel(e.data),
    });
  };  

  const handleBrokerageChange = async (e: any) => {
    setBrokerage(e.value);
    setValue('name', e.data?.name);
    setValue('email', e.data?.email);
    setValue('phone', e.data?.phone);
    setValue('brokerage_id', e.value);
    setValue('brokerage', {
      value: e.value,
      label: e.data?.name,
    });
  };  

  const handleTitleCompanyChange = async (e: any) => {
    setTitleCompany(e.value);
    setValue('name', e.data?.name);
    if(affiliateType == AffiliateType.title_company) {
      setValue('first_name', '');
      setValue('last_name', '');
      setValue('email', e.data?.email);
      setValue('phone', e.data?.phone);
    }
    setValue('title_company_id', e.value);
    setValue('title_company', {
      value: e.value,
      label: e.data?.name,
    });
  };  

  const handleAffiliateTypeChange = (e: any) => {
    setAffiliateType(e.target.value);
  }

  const handleAffiliateTierChange = (e: any) => {
    setAffiliateTier(e.target.value);
  }
  
  const onError = errors => {
    console.log("Validation Errors:", errors);
    // Check for the object-level test error
    // In Hook Form + Yup, it usually appears as errors.message if the whole object fails
    // or under a special key if you named it.
    if (errors.root?.message || errors['']?.message) {
        alert(errors.root?.message || errors['']?.message);
    }
  };
  const onSubmit = async (data: AffiliateForm) => {
    toast.dismiss();

    const name = affiliateType == AffiliateType.other || affiliateType == AffiliateType.title_company_rep ? data.first_name + " " + data.last_name : data.name;
    let AffiliateData: AffiliateModel;

    AffiliateData = {
      name: name,
      email: data.email,
      first_name: data.first_name,
      last_name: data.last_name,
      phone: phoneNumberRawFormat(data.phone),
      affiliate_type: data.affiliate_type,
      affiliate_status: data.affiliate_status,
      affiliate_tier: data.affiliate_tier,
      market_id: data.market_id,
      brokerage_id: data.brokerage_id,
      customer_id: data.customer_id,
      title_company_id: data.title_company_id,      
      affiliate_link: data.affiliate_link,
      is_login_enabled: data.is_login_enabled,
      password: data.password,
    };

    const action = isEdit ? 
      updateAffiliate(AffiliateData, +pathIndex) : 
      createAffiliate(AffiliateData);
    try {
      await dispatch(action);
      await navigate(-1);
    } catch (error) {
      // Handle failure or unexpected errors
      toast.warning(error, { autoClose: false });
    }
}

  const has2Names : boolean = affiliateType === AffiliateType.title_company_rep || affiliateType === AffiliateType.other;
  const hasTitleCompany = affiliateType == AffiliateType.title_company || affiliateType == AffiliateType.title_company_rep;
  const hasBrokerage = affiliateType == AffiliateType.broker;
  const hasCustomer = affiliateType == AffiliateType.agent;
  return (
    <div className="rl-custom-form rl-admin-form-bg rl-userform-section">
      {pageDataLoaded ? (
        <>
          <Form
            onSubmit={handleSubmit(onSubmit, onError)}
            className="form"
            autoComplete="off"
          >
            <Row>
              <Col md="auto" className="flex_center">
                <h1 className="rl-page-title mb-4">
                  {isEdit ? "Update" : "Create"} Affiliate
                </h1>
              </Col>
            </Row>
            <Row className="mb-4">
              <Col className="form-group rl-radiobutton-list rl-custom-radio">
                <FormInputRadio
                  name="affiliate_type"
                  control={control}
                  label="Type"
                  options={transformEnumToOption(AffiliateType)}
                  setValue={setValue}
                  customOnChange={(e) => {
                    handleAffiliateTypeChange(e);
                  }}
                  showEndAdornment={false}
              />
              </Col>
            </Row>
            <Row className="mb-4">
              <Col xl={3} lg={4} md={6} xs={12} className="form-group rl-dropdown-content rl-dropdown-multilist rl-select-noinput">
                <FormInputDropdown
                  placeholder="Assign Market"
                  name="market_id"
                  control={control}
                  label="Select Market"
                  options={marketOptions}
                  setValue={setValue}
                  customOnChange={(e) =>
                    handleMarketChange(e)
                  }
                  defaultValue=""
                  showEndAdornment={false}
                />
              </Col>
              <Col xl={3} lg={4} md={6} xs={12} className="form-group rl-dropdown-content rl-c-dropdown rl-select-noinput rl-asterisk-input">
                <FormInputDropdown
                  placeholder="Select Affiliate Status"
                  name="affiliate_status"
                  control={control}
                  label="Status"
                  options={transformEnumToOption(AffiliateStatus)}
                  setValue={setValue}
                  showEndAdornment={false}
                />
              </Col>
              <Col xl={3} lg={4} md={6} xs={12} className="form-group rl-dropdown-content rl-c-dropdown rl-select-noinput rl-asterisk-input">
                <FormInputDropdown
                  placeholder="Select Affiliate Tier"
                  name="affiliate_tier"
                  control={control}
                  label="Tier"
                  options={transformEnumToOption(AffiliateTier)}
                  setValue={setValue}
                  customOnChange={(e) => {
                    handleAffiliateTierChange(e);
                  }}
                  showEndAdornment={false}
                />
              </Col>
            </Row>
              { has2Names && marketId && (
              <>
                <Row className="mb-4">
                  <Col xl={4} lg={6} md={12} xs={12} className="form-group rl-asterisk-input">
                      <FormInputText
                          name="first_name"
                          control={control}
                          label="First Name"
                      />
                  </Col>
                  <Col xl={4} lg={6} md={12} xs={12} className={'form-group rl-asterisk-input'}
                  >
                      <FormInputText
                              name="last_name"
                              control={control}
                              label="Last Name"
                          />
                  </Col>
                </Row>
                <Row className="mb-4">
                  <Col xl={4} lg={6} md={12} xs={12} className="form-group rl-asterisk-input">
                    <FormInputText
                      name="email"
                      label="Affiliate Email"
                      control={control}
                      placeholder="Enter Affiliate Email"
                      maxLength={50}
                      onChange={(e) => {
                        setValue("email", e.target.value);
                      }}
                    />
                  </Col>
                  <Col xl={3} lg={4} md={6} xs={12} className="form-group">
                    <FormInputText
                      name="phone"
                      label="Affiliate Phone"
                      control={control}
                      placeholder="Enter Affiliate Phone"
                      maxLength={32}
                      onChange={(e) => {
                        setValue("phone", e.target.value);
                      }}
                    />
                  </Col>
                </Row>
              </>              
              )}
              { hasCustomer && marketId && (
              <Row className="mb-4">
                <Col xl={3} lg={4} md={6} xs={12} className="form-group select-agent rl-dropdown-select  rl-dropdown-content rl-dropdown-option rl-dropdown-custom select-agent mb-3">
                  <FormInputAsyncSelect
                    label="Agent"
                    name="customer"
                    control={control}
                    filter={{ marketId: marketId }}
                    type="agent"
                    setValue={setValue}
                    customOnChange={(e) => handleCustomerChange(e)}
                  />
                </Col>
              </Row>
              )}
              { hasBrokerage && marketId && (
              <Row className="mb-4">
                <Col xl={3} lg={4} md={6} xs={12} className="form-group select-agent rl-dropdown-select  rl-dropdown-content rl-dropdown-option rl-dropdown-custom select-agent mb-3">
                  <FormInputAsyncSelect
                    label="Broker"
                    name="brokerage"
                    filter={{ marketId: marketId }}
                    control={control}
                    setValue={setValue}
                    customOnChange={(e) => handleBrokerageChange(e)}
                    type="brokerage"
                  />
                </Col>
              </Row>
              )}
              { hasTitleCompany && marketId && (
              <Row className="mb-4">
                <Col xl={3} lg={4} md={6} xs={12} className="form-group select-agent rl-dropdown-select  rl-dropdown-content rl-dropdown-option rl-dropdown-custom select-agent mb-3">
                  <FormInputAsyncSelect
                    label="Title Company"
                    name="title_company"
                    filter={{ marketId: marketId }}
                    control={control}
                    setValue={setValue}
                    customOnChange={(e) => handleTitleCompanyChange(e)}
                    type="title-company"
                  />
                </Col>
              </Row>
              )}
            {!hasCustomer && (<Row className="mb-4">
              <Col xl={3} lg={4} md={6} xs={12} className="form-group">
                    <FormInputCheckbox
                      name="is_login_enabled"
                      control={control}
                      label="Is Login Enabled"
                      customOnChange={(e) => {
                        handleToggleIsLoginEnabled(e.target.checked);
                      }}
                    />
              </Col>
              {isLoginEnabled && (<Col xl={4} lg={6} md={6} xs={12} className="form-group">
                  <FormInputText
                    name="password"
                    control={control}
                    label="Password"
                    type={password}
                    endAdornment={
                      <span
                        onClick={togglePassword}
                        className="show-hide-icon"
                      >
                        {password === "password" ? <EyeSlash /> : <Eye />}
                      </span>
                    }
                  />
              </Col>)}
            </Row>)}
            <Row className="mb-4">
              <Col xl={4} lg={6} md={6} xs={12} className="form-group rl-dropdown-content rl-select-noinput">
                <FormInputText
                  name="affiliate_link"
                  control={control}
                  label="Affiliate Link"
                  setValue={setValue}
                  showEndAdornment={false}
                  maxLength={255}
                />
              </Col>
            </Row>
            <Row className="mb-4">
              <Col xl={4} lg={6} md={6} xs={12} className="form-group">
                <CustomButton className="rl-btn-secondary mx-1" 
                  disabled={!canGenerateLink()}
                  onClick={() => {
                    handleGenerateLink();
                  }}>
                  Generate Link
                </CustomButton>
                <CustomButton className="rl-btn-secondary mx-1"
                  disabled={affiliateLink && affiliateLink === initialAffiliateLink ? false : true} 
                  onClick={() => {
                      window.open('/#' + affiliateLink);
                  }}>
                  Test Link
                </CustomButton>
                { +pathIndex > 0 && <CustomButton className="rl-btn-secondary mx-1" onClick={() => {
                      window.open('/#/admin/manage-affiliates/landing-page/' + pathIndex);
                  }}>
                  Edit Landing Page
                </CustomButton>}
              </Col>
            </Row>
            <Row className="mx-4 rl-modal-btn gap-2">
              <Col md={12} className="rl-button-group ">
                <CustomButton type="submit" className="rl-btn-primary mx-2">
                  Save
                </CustomButton>
                <CustomButton className="rl-btn-secondary" onClick={
                    () => {
                      navigate(`/admin/manage-affiliates`)}
                  }>
                  Cancel
                </CustomButton>
              </Col>
            </Row>
          </Form>
        </>
      ) : (
        <Spinner />
      )}
    </div>
  )
}
export default Affiliate;
