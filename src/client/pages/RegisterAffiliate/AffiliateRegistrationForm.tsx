import React, { Dispatch } from "react";
import { useNavigate } from "react-router-dom";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../../redux/store";
import { getMarketList } from "../../../redux/market/market.actions";
import { Row, Col, ButtonGroup, Form, Modal, ListGroup, Container } from "react-bootstrap";
import { FormInputText } from "../../../shared/components/FormComponents/FormInputText";
import { FormInputDropdown } from "../../../shared/components/FormComponents/FormInputDropdown";
import { FormInputRadio } from "../../../shared/components/FormComponents/FormInputRadio";
import { FormInputAsyncSelect } from "../../../shared/components/FormComponents/FormInputAsyncSelect";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { transformEnumToOption, transformNameAndIdToOption } from "../../../utils/DropdownOptions";
import { yupResolver } from "@hookform/resolvers/yup";
import { FormAffiliateRegistration, AffiliateRegistrationSchema } from "./AffiliateRegistrationSchema";
import { toast } from "react-toastify";
import { AffiliateModel } from "../../../admin/models/AffiliateModel";
import { MarketModel } from "../../../shared/model/Market";
import {
  addUnderscore, invImageURL,
  makeUpperCaseAfterCommas,
  numsOnly,
  removeUnderscore,
  phoneNumberRawFormat,
  makeValidName
} from "../../../utils/TextFormat";
import { formatPhoneNumber } from "../../../utils/Validations";
import { AffiliateType } from '@listerassister/rl-design-library';
import { AffiliateStatus } from '../../../enums/affiliate-status.enum';
import { AffiliateTier } from '../../../enums/affiliate-tier.enum';
import { AffiliateConfig } from "../../../constants/affiliate.constant";
import Affiliate from "../../../admin/pages/ManageAffiliates/AffiliateForm";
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
import {
  refreshLogin,
  register,
} from "../../../redux/auth/auth.actions";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import { BrokerageModel } from "./BrokerageModel";
import { BrokerageSchema, FormBrokerage } from "./BrokerageSchema";
import { FormTitleCompany, TitleCompanySchema } from "./TitleCompanySchema";
import BrokerageService from "../../../api/brokerage.service";
import UserService from "../../../api/user.service";
import { TitleCompanyModel } from "./TitleCompanyModel";
import { set } from "lodash";
import { Eye, EyeSlash } from "react-bootstrap-icons";
import { FormInputCheckbox } from "../../../shared/components/FormComponents/FormInputCheckbox";
import { acceptTerms } from "../../../constants/Consts";

interface AffiliateRegistrationFormProps {
}

const AffiliateRegistrationForm: React.FunctionComponent<AffiliateRegistrationFormProps> = ({
}) => {
  // state
  const dispatch: Dispatch<any> = useDispatch();
  const navigate = useNavigate();

  React.useEffect(() => {
    dispatch(getMarketList());
  }, [dispatch]);

  const marketList: MarketModel[] = useSelector(
    (state: RootState) => state.market.marketList
  );

  const affiliateConfig: AffiliateConfig = useSelector(getAffiliateConfig);

  React.useEffect(() => {
      if (marketList) {
        const marketOptionsDropDown = transformNameAndIdToOption(marketList);
        setMarketOptions(marketOptionsDropDown);
      }
  }, [marketList]);
  
  const [marketOptions, setMarketOptions] = React.useState<any>([]);
  const [marketId, setMarket] = React.useState();
  const [affiliateType, setAffiliateType] = React.useState();
  const [titleCompany, setTitleCompany] = React.useState<TitleCompanyModel>();
  const [brokerage, setBrokerage] = React.useState<BrokerageModel>();
  const [showModalBrokerage, setShowModalBrokerage] = React.useState(false);
  const [showModalTitleCompany, setShowModalTitleCompany] = React.useState(false);
  const [password, setPassword] = React.useState("password");
  const [passwordConfirm, setPasswordConfirm] = React.useState("password");

  const methods = useForm<FormAffiliateRegistration>({
    resolver: yupResolver(AffiliateRegistrationSchema()),
  });

  const { handleSubmit, formState: { errors }, control, reset, setValue, getValues, watch } = methods;

  const phoneNumberWatch = useWatch({
    control,
    name: "phone",
  });

  React.useEffect(() => {
    if (phoneNumberWatch && phoneNumberWatch.length > 0) {
      let FPN = formatPhoneNumber(phoneNumberWatch);
      setValue("phone", FPN);
    }
  }, [phoneNumberWatch]);

  React.useEffect(() => {
    initializeForm();
  }, []);
  
  const initializeForm = () => {
    setAffiliateType(AffiliateType.other as any);
    setValue("affiliate_type", AffiliateType.other);
  };

  const togglePassword = () => {
    setPassword(password === "password" ? "text" : "password");
  };

  const toggleConfirmPassword = () => {
    setPasswordConfirm(passwordConfirm === "password" ? "text" : "password");
  };

  const handleMarketChange = async (e: any) => {
    setMarket(e.target.value);
  };

  const handleBrokerageChange = async (e: any) => {
    if(!e.value) {
      setShowModalBrokerage(true);
    } else {
      setBrokerage(e.data);
      setValue('name', e.data?.name);
      setValue('email', e.data?.email);
      setValue('phone', e.data?.phone);
      setValue('brokerage_id', e.value);
      setValue('brokerage', {
        value: e.value,
        label: e.data?.name,
        data: e.data,
      });
    }
  };  

  const handleTitleCompanyChange = async (e: any) => {
    if(!e.value) {
      setShowModalTitleCompany(true);
    } else {
      setTitleCompany(e.data);
      setValue('name', e.data?.name);
      setValue('email', e.data?.email);
      setValue('phone', e.data?.phone);
      setValue('title_company_id', e.value);
      setValue('title_company', {
        value: e.value,
        label: e.data?.name,
        data: e.data,
      });
    }
  };  

  const handleAffiliateTypeChange = (e: any) => {
    setAffiliateType(e.target.value);
  }

  const methodsBrokerage = useForm<FormBrokerage>({
    resolver: yupResolver(BrokerageSchema),
  });

  const {
    register: brokerageRegister,
    handleSubmit: brokerageHandleSubmit,
    control: brokerageControl,
    setValue: setValueBrokerage,
  } = methodsBrokerage;

  const addBroker = (data: BrokerageModel) => {
    return BrokerageService.addBrokerage(data).then(
      async (response) => {
        toast.success("New Brokerage Added");
        setBrokerage(response.data.data);
        setValue('brokerage', {
          value: response.data.data.id,
          label: response.data.data.name,
          data: response.data.data,
        });
        setValue('name', response.data.data.name);
        setValue('brokerage_id', response.data.data.id);
        setShowModalBrokerage(false);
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

  const onSubmitBrokerage = (data: BrokerageModel) => {
    toast.dismiss();
    addBroker(data);
  };

  const methodsTitleCompany = useForm<FormTitleCompany>({
    resolver: yupResolver(TitleCompanySchema),
  });

  const {
    register: titleCompanyRegister,
    handleSubmit: titleCompanyHandleSubmit,
    control: titleCompanyControl,
    setValue: setValueTitleCompany,
  } = methodsTitleCompany ;

  const addTitleCompany = (data: TitleCompanyModel) => {
    return UserService.addTitleCompany(data).then(
      async (response) => {
        toast.success("New Title Company Added");
        setTitleCompany(response.data.data);
        setValue('title_company', {
          value: response.data.data.id,
          label: response.data.data.name,
          data: response.data.data,
        });
        setValue('name', response.data.data.name);
        setValue('title_company_id', response.data.data.id);
        setShowModalTitleCompany(false);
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

  const onSubmitTitleCompany = (data: TitleCompanyModel) => {
    toast.dismiss();
    addTitleCompany(data);
  };

  const onSubmit = async (data: FormAffiliateRegistration) => {
        toast.dismiss();

        let AffiliateData: AffiliateModel;

        AffiliateData = {
          email: data.email,
          phone: phoneNumberRawFormat(data.phone),
          affiliate_type: data.affiliate_type,
          affiliate_status: AffiliateStatus.active,
          affiliate_tier: AffiliateTier.normal,
          market_id: data.market_id ? Number(data.market_id) : null,
          password: data.password,
          is_login_enabled: true,
        };

        switch (data.affiliate_type) {
          case AffiliateType.broker:
            AffiliateData.first_name = null;
            AffiliateData.last_name = null;
            AffiliateData.name = data.brokerage_name;
            AffiliateData.affiliate_link = `${affiliateConfig.baseUrl}/${makeValidName(data.brokerage_name)}`,
            AffiliateData.brokerage_id = data.brokerage_id;
            AffiliateData.brokerage_name = data.brokerage_name;
            break;
          case AffiliateType.title_company:
            AffiliateData.first_name = null;
            AffiliateData.last_name = null;
            AffiliateData.name = data.title_company_name;
            AffiliateData.affiliate_link = `${affiliateConfig.baseUrl}/${makeValidName(data.title_company_name)}`,
            AffiliateData.title_company_id = data.title_company_id;
            AffiliateData.title_company_name = data.title_company_name;
            break;
          case AffiliateType.title_company_rep:
            AffiliateData.first_name = data.first_name;
            AffiliateData.last_name = data.last_name;
            AffiliateData.name = data.first_name + " " + data.last_name;
            AffiliateData.affiliate_link = `${affiliateConfig.baseUrl}/${makeValidName(data.first_name + " " + data.last_name)}`;
            AffiliateData.title_company_id = data.title_company_id;
            AffiliateData.title_company_name = data.title_company_name;
            break;
          case AffiliateType.other:
            AffiliateData.first_name = data.first_name;
            AffiliateData.last_name = data.last_name;
            AffiliateData.name = data.first_name + " " + data.last_name;
            AffiliateData.affiliate_link = `${affiliateConfig.baseUrl}/${makeValidName(data.first_name + " " + data.last_name)}`;
            break;
        }
        try {
            await dispatch(createAffiliate(AffiliateData));
            await navigate('/');
        } catch (error) {
            toast.warning(error, { autoClose: false });
        }
  }

  let brokerDefined = brokerage && Number(brokerage.id) > 0;
  let titleCompanyDefined = titleCompany && Number(titleCompany.id) > 0;
  let showTitleCompanyBlock = affiliateType == AffiliateType.title_company || affiliateType == AffiliateType.title_company_rep;
  let showBrokerageBlock = affiliateType == AffiliateType.broker;
  let showNameBlock = affiliateType == AffiliateType.other
    || (affiliateType == AffiliateType.title_company_rep && titleCompanyDefined);
  let showContactBlock = affiliateType == AffiliateType.other 
    || (affiliateType == AffiliateType.title_company_rep && titleCompanyDefined)
    || (affiliateType == AffiliateType.title_company && titleCompanyDefined)
    || (affiliateType == AffiliateType.broker && brokerDefined);
  let showPasswordBlock = showContactBlock;
  return (
    <div className="register-affiliate-page rl-customer-form">
        <Row className="mb-4 d-flex justify-content-center">
          <Col xl={8} lg={8} md={8} xs={12} className="d-flex justify-content-center fs-4 p-3 mt-4">
            <Form
              onSubmit={handleSubmit(onSubmit)}
              className="form"
              autoComplete="off"
            >
            <Container>
              <Row className="mb-4">
                <Col className="d-flex justify-content-center">
                  <div className="w-100">
                    <h2 className="w-100 text-center"><strong>Maximize your earnings!</strong></h2>
                    <div>
                      As an affiliate, you will earn credits for every order placed by your referrals. The key to the referral program
                      is the landing page. After you register as an affiliate, a landing page will be created for you.  Using the web address of the landing page as
                      a sales tool, you invite propects to register as customers with Rocket Lister. That's it!  Once your prospect pushes the "Register Now" button on your
                      landing page, you start earning!  
                    </div>
                  </div>
                </Col>
              </Row>
              <Row className="mb-4">
                <Col className="form-group rl-radiobutton-list rl-custom-radio no-asterisk">
                  <FormInputRadio
                    name="affiliate_type"
                    control={control}
                    label="Affiliate Type"
                    options={transformEnumToOption(AffiliateType, (key) => key !== AffiliateType.agent)}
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
              </Row>
              {showBrokerageBlock && marketId && (<Row className="mb-4">
                  <Col className="form-group select-agent rl-dropdown-select  rl-dropdown-content rl-dropdown-option rl-dropdown-custom select-agent">
                    <FormInputAsyncSelect
                      label="Broker"
                      placeholder="Select Brokerage or Add New..."
                      name="brokerage"
                      filter={{ marketId: marketId }}
                      control={control}
                      setValue={setValue}
                      customOnChange={(e) => handleBrokerageChange(e)}
                      type="brokerage"
                      addNewOption={true}
                    />
                  </Col>
                </Row>)}
                {showTitleCompanyBlock && marketId && (<Row className="mb-4">
                  <Col className="form-group select-agent rl-dropdown-select  rl-dropdown-content rl-dropdown-option rl-dropdown-custom select-agent">
                    <FormInputAsyncSelect
                      label="Title Company"
                      placeholder="Select Title Company or Add New..."
                      name="title_company"
                      filter={{ marketId: marketId }}
                      control={control}
                      setValue={setValue}
                      customOnChange={(e) => handleTitleCompanyChange(e)}
                      type="title-company"
                      addNewOption={true}
                    />
                  </Col>
              </Row>)}
                { showNameBlock && (<Row className="mb-4">
                  <Col xl={6} lg={6} md={12} xs={12} className="form-group rl-asterisk-input">
                    <FormInputText
                      name="first_name"
                      label="First Name"
                      control={control}
                      placeholder="Enter First Name"
                      maxLength={50}
                      onChange={(e) => {
                        setValue("first_name", e.target.value);
                      }}
                    />
                  </Col>
                  <Col xl={6} lg={6} md={12} xs={12} className="form-group rl-asterisk-input">
                    <FormInputText
                      name="last_name"
                      label="Last Name"
                      control={control}
                      placeholder="Enter Last Name"
                      maxLength={50}
                      onChange={(e) => {
                        setValue("last_name", e.target.value);
                      }}
                    />
                  </Col>
                </Row>)}
                  { showContactBlock && (<Row className="mb-4">
                  <Col xl={6} lg={6} md={12} xs={12} className="form-group">
                    <FormInputText
                      name="email"
                      label="Email"
                      control={control}
                      placeholder="Enter Affiliate Email"
                      maxLength={50}
                      onChange={(e) => {
                        setValue("email", e.target.value);
                      }}
                    />
                  </Col>
                  <Col xl={6} lg={4} md={6} xs={12} className="form-group">
                    <FormInputText
                      name="phone"
                      label="Phone"
                      control={control}
                      placeholder="Enter Affiliate Phone"
                      maxLength={32}
                      onChange={(e) => {
                        setValue("phone", e.target.value);
                      }}
                    />
                  </Col>
                </Row>)}
                { showPasswordBlock && (<Row className="mb-4">
                  <Col xs={12} md={4} className="form-group">
                    <FormInputText
                      name="password"
                      control={control}
                      label="Password"
                      type={password === "password" ? "password" : "text"}
                        endAdornment={
                          <span onClick={togglePassword} className="show-hide-icon">
                            {password === "password" ? <EyeSlash /> : <Eye />}
                          </span>
                        }
                      />
                      </Col>
                      <Col xs={12} md={4} className="form-group">
                        <FormInputText
                          name="confirmPassword"
                          control={control}
                          label="Re-type Password"
                          type={passwordConfirm === "password" ? "password" : "text"}
                          endAdornment={
                            <span
                              onClick={toggleConfirmPassword}
                              className="show-hide-icon"
                            >
                              {passwordConfirm === "password" ? <EyeSlash /> : <Eye />}
                            </span>
                          }
                        />
                  </Col>
                </Row>)}
                <Row className="mb-4">
                  <div className="flex_center mb-4">
                    <div className="form-group no-asterisk rl_radio_form">
                      <FormInputCheckbox
                        name="acceptTerms"
                        control={control}
                        options={acceptTerms} 
                        setValue={setValue}
                        label={
                          <>
                            I agree to{" "}
                            <a
                              href="https://rocketlister.com/terms"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Terms of Service
                            </a>
                          </>
                        }
                      />
                    </div>
                  </div>
                </Row>
                <Row className="mx-4 rl-modal-btn gap-2">
                  <Col md={12} className="rl-button-group ">
                    <CustomButton type="submit" className="rl-btn-primary mx-2">
                      Register as Affiliate
                    </CustomButton>
                  </Col>
                </Row>
              </Container>
            </Form>
            <CustomModal
              showConfirmCallToAction={true}
              show={showModalBrokerage}
              close={() => setShowModalBrokerage(false)}
              footer={false}
              header={true}
              headerTitle="Add New Brokerage"
              size="sm"
              className="rl-custom-modal"
            >
              <Modal.Body className="reset-password ">
                <Form
                  onSubmit={brokerageHandleSubmit(onSubmitBrokerage)}
                  className="form mb-4"
                >
                  <input type="hidden" name="market_id" {...brokerageRegister("market_id")} value={marketId} />
                  <Row className="mb-3">
                    <Col className="form-group text-start">
                      <FormInputText
                        name="name"
                        control={brokerageControl}
                        label="Brokerage Name"
                      />
                    </Col>
                  </Row>
                  <Row className="mt-4 rl-modal-btn">
                    <Col md={12} className="rl-button-group ">
                      <CustomButton type="submit" className="rl-btn-primary mx-2">
                        Save
                      </CustomButton>
                      <CustomButton
                        className="rl-btn-secondary"
                        onClick={() => setShowModalBrokerage(false)}
                      >
                        Cancel
                      </CustomButton>
                    </Col>
                  </Row>
                </Form>
              </Modal.Body>
            </CustomModal>
            <CustomModal
              showConfirmCallToAction={true}
              show={showModalTitleCompany}
              close={() => setShowModalTitleCompany(false)}
              footer={false}
              header={true}
              headerTitle="Add New Title Company"
              size="sm"
              className="rl-custom-modal"
            >
              <Modal.Body className="reset-password ">
                <Form
                  onSubmit={titleCompanyHandleSubmit(onSubmitTitleCompany)}
                  className="form mb-4"
                >
                  <input type="hidden" name="market_id" {...titleCompanyRegister("market_id")} value={marketId} />
                  <Row className="mb-3">
                    <Col className="form-group text-start">
                      <FormInputText
                        name="name"
                        control={titleCompanyControl}
                        label="Title Company Name"
                      />
                    </Col>
                  </Row>
                  <Row className="mt-4 rl-modal-btn">
                    <Col md={12} className="rl-button-group ">
                      <CustomButton type="submit" className="rl-btn-primary mx-2">
                        Save
                      </CustomButton>
                      <CustomButton
                        className="rl-btn-secondary"
                        onClick={() => setShowModalTitleCompany(false)}
                      >
                        Cancel
                      </CustomButton>
                    </Col>
                  </Row>
                </Form>
              </Modal.Body>
            </CustomModal>
          </Col>
          <Col xl={4} lg={4} md={4} xs={12} className="d-flex justify-content-center fs-4 border border-dark border-2 p-3 mt-4">
            <div className="w-100">
              <h2 className="w-100 text-center"><strong>Program Summary</strong></h2>
              <ul>
                <li>Credits are worth ${affiliateConfig.creditValue} each and can be used when ordering products from Rocket Lister</li>
                <li>Each order an affiliate makes earns {affiliateConfig.tierConfigs[AffiliateTier.normal].creditsPerOrder} credits</li>
                <li>Earn more credits with each referral order after reaching certain goals:</li>
                <ul>
                  <li>Bronze: {affiliateConfig.tierConfigs[AffiliateTier.bronze].creditsPerOrder} credits/order after {affiliateConfig.tierConfigs[AffiliateTier.bronze].referralThreshold} referral orders</li>
                  <li>Silver: {affiliateConfig.tierConfigs[AffiliateTier.silver].creditsPerOrder} credits/order after {affiliateConfig.tierConfigs[AffiliateTier.silver].referralThreshold} referral orders</li>
                  <li>Gold: {affiliateConfig.tierConfigs[AffiliateTier.gold].creditsPerOrder} credits/order after {affiliateConfig.tierConfigs[AffiliateTier.gold].referralThreshold} referral orders</li>
                </ul>
              </ul>
              See program details for a complete list of affiliate program terms.  Register as an affiliate today!
            </div>
          </Col>
        </Row>
    </div>
  );
};

export default AffiliateRegistrationForm;
