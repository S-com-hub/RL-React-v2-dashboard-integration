import React, { Dispatch } from "react";
import { useLocation, useNavigate } from "react-router-dom";
// hook-forms
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { FormAffiliateProfile, AffiliateProfileSchema } from "./AffiliateProfileSchema";
import {
  BrokerageInfoSchema,
  FormBrokerageInfo,
} from "../../../client/pages/UpdateProfile/BrokerageInfoSchema";
// redux
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import {
  getBrokerageById,
  getTitleCompanyById,
  editTitleCompany,
  updateBrokerByAdmin,
} from "../../../redux/user/user.actions";
import { selectCurrentUserRole } from "../../../redux/auth/auth.selectors";
import BrokerageService from "../../../api/brokerage.service";
import { getPackageById } from "../../../redux/plan/plan.actions";
// utils
import { formatName } from "../../../utils/Split";
import {
  addUnderscore, invImageURL,
  makeUpperCaseAfterCommas,
  numsOnly,
  removeUnderscore,
  humanize
} from "../../../utils/TextFormat";
import {
  intentTypeOptions,
  notificationTypeOptions,
} from "../../../constants/Consts";
import { transformNameAndIdToOption } from "../../../utils/DropdownOptions";
import { formatPhoneNumber } from "../../../utils/Validations";
import { toTitleCase } from "../../../utils/TitleCase";
// model
import { UserProfileModel } from "../../../shared/model/UserProfile";
import { MarketModel } from "../../../shared/model/Market";
import { LocationInfoObject } from "../../../shared/model/Location";
import { BrokerageModel } from "../../../shared/model/Brokerage";
// ui
import PlacesSearch from "../../../shared/components/Address/PlacesSearch";
import Spinner from "../../../shared/components/Spinner/Spinner";
import Avatar from "../../../shared/components/Avatar/Avatar";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import ImageUpload from "../../../shared/components/ImageUpload/ImageUpload";
import CustomButton from "../../../shared/components/Button/CustomButton";
import Title from "../../../shared/components/Title/Title";
import { FormInputText } from "../../../shared/components/FormComponents/FormInputText";
import { FormInputSwitch } from "../../../shared/components/FormComponents/FormInputSwitch";
import { FormInputDropdown } from "../../../shared/components/FormComponents/FormInputDropdown";
import { FormInputCheckBoxMulti } from "../../../shared/components/FormComponents/FormInputChecBoxMulti";
import { FormInputAsyncSelect } from "../../../shared/components/FormComponents/FormInputAsyncSelect";
import { Grid } from "@mui/material";
import { Row, Col, ButtonGroup, Form, Modal, Image, ListGroup } from "react-bootstrap";
// icons
import { Eye, EyeSlash, PencilFill, Upload, X, QuestionCircle, Lock } from "react-bootstrap-icons";
import { toast } from "react-toastify";
import { AffiliateModel } from "../../../admin/models/AffiliateModel";
import { AffiliateType } from "@listerassister/rl-design-library";
import { set } from "lodash";
import Affiliate from "../../../admin/pages/ManageAffiliates/AffiliateForm";
import { selectAffiliateById } from "../../../redux/affiliate/affiliate.selectors";
import { FormUpdateProfilePassword, UpdateProfilePasswordSchema } from "../UpdateProfile/UpdateProfileSchema";
import { updateAffiliate, updatePassword } from "../../../redux/affiliate/affiliate.actions";
import { TitleCompanyModel } from "../RegisterAffiliate/TitleCompanyModel";

interface AffiliateProfileProps { 
    affiliate? : AffiliateModel;
}

const AffiliateProfileForm: React.FunctionComponent<AffiliateProfileProps> = (
    { affiliate }
) => {
  // navigate
  let navigate = useNavigate();
  const location = useLocation();
  const [affiliateType, setAffiliateType] = React.useState(AffiliateType.other);
  const [brokerageId, setBrokerageId] = React.useState<number>(0);
  const [brokerageName, setBrokerageName] = React.useState<string>("");
  const [titleCompanyId, setTitleCompanyId] = React.useState<number>(0);
  const [titleCompanyName, setTitleCompanyName] = React.useState<string>("");
  const [isLoadingPhoto, setIsLoadingPhoto] = React.useState<boolean>(false);
  const [passwordOld, setPasswordOld] = React.useState("password");
  const [passwordNew, setPasswordNew] = React.useState("password");
  const [passwordConfirm, setPasswordConfirm] = React.useState("password");
  const [eyeConfirm, setEyeConfirm] = React.useState(true);
  const [eyeOld, setEyeOld] = React.useState(true);
  const [eyeNew, setEyeNew] = React.useState(true);

  // store
  const dispatch: Dispatch<any> = useDispatch();

  const selectedAffiliate: AffiliateModel = useSelector(selectAffiliateById);
  
  const marketList: MarketModel[] = useSelector(
    (state: RootState) => state.market.marketList
  );

  // hook-forms
  const methods = useForm<FormAffiliateProfile>({
    resolver: yupResolver(AffiliateProfileSchema(affiliateType)),
  });

  const { handleSubmit, control, reset, setValue, getValues, watch } = methods;
  // update-password-hook-forms
  const methodsUpdatePassword = useForm<FormUpdateProfilePassword>({
    resolver: yupResolver(UpdateProfilePasswordSchema),
  });

  const {
    handleSubmit: updatePasswordHandleSubmit,
    control: updatePasswordControl,
  } = methodsUpdatePassword;
  // brokerage-hook-forms
  const methodsBrokerage = useForm<FormBrokerageInfo>({
    resolver: yupResolver(BrokerageInfoSchema),
  });

  const {
    handleSubmit: brokerageHandleSubmit,
    control: brokerageControl,
    setValue: setValueBrokerage,
  } = methodsBrokerage;

  // watch
  const w_primary_contact_phone = useWatch({
    control,
    name: "phone",
  });

  React.useEffect(() => {
    if (w_primary_contact_phone && w_primary_contact_phone.length > 0) {
      let FPN = formatPhoneNumber(w_primary_contact_phone);
      setValue("phone", FPN);
    }
  }, [w_primary_contact_phone]);

  // page rendered and data loaded
  const [pageDataLoaded, setPageDataLoaded] = React.useState<boolean>(false);
  const [add, setAdd] = React.useState<LocationInfoObject>();
  // user type

  // market-broker initial state
  const [initialState, setInitialState] = React.useState<any>([]);
  const [selectedIndex, setSelectedIndex] = React.useState();
  // market
  const [marketOptions, setMarketOptions] = React.useState<any>([]);
  const [marketId, setMarketId] = React.useState<number>(0);
  // broker
  const [showModalOtherBrokerage, setShowModalOtherBrokerage] =
    React.useState(false);
  const toggleModalOtherBrokerage = () => {
    setShowModalOtherBrokerage((v) => !v);
  };
  const [logoData, setLogoData] = React.useState(null);
  // password-toggling
  const [password, setPassword] = React.useState("password");
  const togglePassword = () => {
    setPassword(password === "password" ? "text" : "password");
  };

  const [showModalUpdateLogo, setShowModalUpdateLogo] = React.useState(false);
  const toggleModalUploadLogo = React.useCallback(() => {
    setShowModalUpdateLogo((v) => !v);
  }, []);

  //  auto-complete toggling
  const [showAutoComplete, setShowAutocomplete] = React.useState(false);
  const [showModalUpdatePassword, setShowModalUpdatePassword] =
    React.useState(false);
  const toggleAutocomplete = React.useCallback(() => {
    setShowAutocomplete((v) => !v);
  }, []);
  const toggleModalUpdatePassword = () => {
    setShowModalUpdatePassword((v) => !v);
  };

  const togglePasswordOld = () => {
    if (passwordOld === "password") {
      setPasswordOld("text");
      setEyeOld(false);
    } else {
      setPasswordOld("password");
      setEyeOld(true);
    }
  };
  const togglePasswordNew = () => {
    if (passwordNew === "password") {
      setPasswordNew("text");
      setEyeNew(false);
    } else {
      setPasswordNew("password");
      setEyeNew(true);
    }
  };
  const togglePasswordConfirm = () => {
    if (passwordConfirm === "password") {
      setPasswordConfirm("text");
      setEyeConfirm(false);
    } else {
      setPasswordConfirm("password");
      setEyeConfirm(true);
    }
  };

  const toggleModalLogo = () => {
    setShowModalUpdateLogo((v) => !v);
  };

  // helper function to set initial affiliate state
  const setInitialAffiliateState = (affiliateType, getDataFn) => {
    setAffiliateType(affiliateType);
    getDataFn();
  };

  //  clean up
  React.useEffect(() => {
    return () => {
      reset();
    };
  }, []);

  // set user-type
  React.useEffect(() => {
    setAffiliateType(affiliate?.affiliate_type || AffiliateType.other);
    setBrokerageId(affiliate?.brokerage?.id || 0);
    setBrokerageName(affiliate?.brokerage?.name || "");
    setTitleCompanyId(affiliate?.title_company?.id || 0);
    setTitleCompanyName(affiliate?.title_company?.name || "");
    switch(affiliate?.affiliate_type) {
        case AffiliateType.agent:
            break;
        case AffiliateType.broker:
            setInitialAffiliateState(AffiliateType.broker, () => {
            });
            break;
        case AffiliateType.title_company:
            setInitialAffiliateState(AffiliateType.title_company, () => {
            }); 
            break;
        case AffiliateType.title_company_rep:
            setInitialAffiliateState(AffiliateType.title_company_rep, () => {
            }); 
            break;
        case AffiliateType.other:
            break;
        default:
            break;
    }
  }, []);

  React.useEffect(() => {
    if (selectedAffiliate) {
      setValue("phone", selectedAffiliate.phone);
      setValue("email", selectedAffiliate.email);
      setValue("first_name", selectedAffiliate.first_name);
      setValue("last_name", selectedAffiliate.last_name);
      setValue("name", selectedAffiliate.name);
      setMarketId(selectedAffiliate.market?.id)
      setValue("market_id", selectedAffiliate.market?.id);
      switch(selectedAffiliate.affiliate_type) {
        case AffiliateType.agent:
            break;
        case AffiliateType.broker:
            handleBrokerageData(selectedAffiliate.brokerage);
            break;
        case AffiliateType.title_company:
            handleTitleCompanyData(selectedAffiliate.title_company);
            break;
        case AffiliateType.title_company_rep:
            handleTitleCompanyData(selectedAffiliate.title_company);
            break;
      }
      setPageDataLoaded(true);
    }
  }, [selectedAffiliate]);

  const handleBrokerageData = (selectedBroker) => {
    setValue("name", selectedBroker.name);
    setValue("market", selectedBroker.market_id);
    setValue("address", selectedBroker.address);
    setValue("city", selectedBroker.city);
    setValue("state", selectedBroker.state);
    setValue("zipcode", selectedBroker.zipcode);
    setValue("brokerage", {
      label: selectedBroker.name,
      value: selectedBroker.id,
    });
    if(selectedBroker.icon) {
      setValue("brokerage_icon", selectedBroker.icon);
      setLogoData(selectedBroker.icon);
    }
  };

  const handleTitleCompanyData = (selectedTitleCompany) => {
    setValue("name", selectedTitleCompany.name);
    setValue("market", selectedTitleCompany.market_id);
    setValue("address", selectedTitleCompany.address);
    setValue("city", selectedTitleCompany.city);
    setValue("state", selectedTitleCompany.state);
    setValue("zipcode", selectedTitleCompany.zipcode);
    setValue("title_company", {
      label: selectedTitleCompany.name,
      value: selectedTitleCompany.id,
    });
    if(selectedTitleCompany.icon) {
      setValue("title_company_icon", selectedTitleCompany.icon);
      setLogoData(selectedTitleCompany.icon);
    }
  };

  // logo upload
  const logoUpload = (logoURL: string) => {
    setLogoData(logoURL);
    toggleModalUploadLogo();
  };

  // market dropdown
  React.useEffect(() => {
    if (marketList) {
      const marketOptionsDropDown = transformNameAndIdToOption(marketList);
      setMarketOptions(marketOptionsDropDown);
    }
  }, [marketList]);

  const handleMarketChange = async (e: any, index?: any) => {
    setMarketId(Number(e.target.value));
  };
  const handleBrokerageChange = async (
    e: any,
  ) => {
    setBrokerageId(Number(e.target.value));
  };
  const handleTitleCompanyChange = async (
    e: any,
  ) => {
    setTitleCompanyId(Number(e.target.value));
  };
  // submit other brokerage
  const addBroker = (data: BrokerageModel) => {
    return BrokerageService.addBrokerage(data).then(
      async (response) => {
        toast.success(toTitleCase("new brokerage added"));
        toggleModalOtherBrokerage();
      },
      (error) => {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();

        toast.warning(message, { autoClose: false });
        throw new Error(message);
      }
    );
  };

  const onSubmitUpdatePassword = (data: FormUpdateProfilePassword) => {
    let UpdatePasswordData: any = {
      old_password: data.old_password,
      new_password: data.new_password,
      user_name: selectedAffiliate.email,
    };
    dispatch(updatePassword(UpdatePasswordData));
    toggleModalUpdatePassword();
  };

  const onSubmit = async (data: FormAffiliateProfile) => {
    toast.dismiss();
    let affiliateData: AffiliateModel;

    affiliateData = {
      ...selectedAffiliate,
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email,
      phone: numsOnly(numsOnly(data.phone)),
      market_id: Number(data.market_id),
      address: data.address,
      city: data.city,
      state: data.state,
      zipcode: data.zipcode
    };


    switch (affiliateType) {
      case AffiliateType.broker:
        affiliateData.brokerage_id = brokerageId;
        affiliateData.brokerage_name = brokerageName;
        affiliateData.brokerage_icon = logoData;        
        break;
      case AffiliateType.title_company:
      case AffiliateType.title_company_rep:
        affiliateData.title_company_id = titleCompanyId;
        affiliateData.title_company_name = titleCompanyName;
        affiliateData.title_company_icon = logoData;
        break;
      case AffiliateType.title_company_rep:
        affiliateData.title_company_id = titleCompanyId;
        affiliateData.title_company_name = titleCompanyName;
        affiliateData.title_company_icon = logoData;
        affiliateData.name = data.first_name + " " + data.last_name;
        break;
      case AffiliateType.other:
        affiliateData.name = data.first_name + " " + data.last_name;
        break;
    }
    try {
      await dispatch(updateAffiliate(affiliateData, affiliate.id));
      toast.success("Affiliate profile updated successfully");
      navigate("/affiliates/dashboard");
    } catch (error) {
      toast.warning(error, { autoClose: false });
    }
  }
  const hasLogo : boolean = affiliateType === AffiliateType.broker || affiliateType === AffiliateType.title_company;
  const hasAddress : boolean = affiliateType === AffiliateType.broker || affiliateType === AffiliateType.title_company;
  const has2Names : boolean = affiliateType === AffiliateType.title_company_rep || affiliateType === AffiliateType.other;
  const hasTitleCompany = affiliateType == AffiliateType.title_company || affiliateType == AffiliateType.title_company_rep;
  const hasBrokerage = affiliateType == AffiliateType.broker;
  return (
    <div className="rl-custom-form rl-admin-form-bg rl-userform-section">
        {pageDataLoaded ? (<>
            <Form
            onSubmit={handleSubmit(onSubmit)}
            className="form"
            autoComplete="off"
            >
                <Row>
                    <Col lg={7} md={7} sm={12} xs={12} className="custom-form-bg">
                        <Row>
                            <Col
                                md={4}
                                xs={12}
                                className="form-group"
                                style={{ display: "none" }}
                            ></Col>
                            <Col md="auto" className="flex_center">
                                <h1 className="rl-page-title mb-4">
                                {"Update "}{humanize(affiliateType)}{" Profile"}
                                </h1>
                            </Col>
                        </Row>
                        <Row>
                            { hasLogo && (<div className="rl-logo-img">
                              {logoData !== null && (
                                <div className="dashboard-row mb-4">
                                  {isLoadingPhoto ? (
                                    <Spinner />
                                  ) : (
                                    <Image src={
                                      logoData ? invImageURL(logoData) : ""
                                    } width="200px" height="100%" />
                                  )}
                                </div>
                              )}
                              <div className="mt-4 mb-5">
                                <CustomButton onClick={toggleModalLogo} icon={<Upload />}>
                                  Upload Logo
                                </CustomButton>
                              </div>
                            </div>)}
                        </Row>
                        <Row>
                          <Col className="form-group rl-dropdown-content rl-select-noinput rl-asterisk-input">
                              <FormInputDropdown
                                  placeholder="Assign Market"
                                  name="market_id"
                                  control={control}
                                  label="Select Market"
                                  options={marketOptions}
                                  setValue={setValue}
                                  customOnChange={(e) => handleMarketChange(e)}
                              />
                          </Col>
                        {hasBrokerage && (<Col className="form-group rl-dropdown-select  rl-dropdown-content rl-dropdown-option rl-dropdown-custom  rl-asterisk-input">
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
                            </Col>)}
                          {hasTitleCompany && (<Col className="form-group rl-dropdown-select  rl-dropdown-content rl-dropdown-option rl-dropdown-custom rl-asterisk-input">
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
                            </Col>)}
                        </Row>
                        { has2Names && (<Row className="mb-4">
                            <Col
                            className={'form-group'}
                            >
                                <FormInputText
                                    name="first_name"
                                    control={control}
                                    label="First Name"
                                />
                            </Col>
                            <Col
                                className={'form-group'}
                            >
                                <FormInputText
                                        name="last_name"
                                        control={control}
                                        label="Last Name"
                                    />
                            </Col>
                        </Row>)}
                        <Row className="mb-4">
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
                        </Row>
                        { hasAddress && (
                            <Row className="rl-dropdown-content mb-3">
                                {showAutoComplete ? (
                                    <Col xs={12} md={4} className="mb-3">
                                        <PlacesSearch
                                            label="Address"
                                            type="admin-user-address"
                                            getFormattedAddress={setAdd}
                                        />
                                    </Col>
                                ) : (
                                    <Col xs={12} md={6} className="mb-3 no-asterisk">
                                        <FormInputText
                                            name="address"
                                            control={control}
                                            label="Address"
                                            endAdornment={<X />}
                                            endAdornmentOnclick={toggleAutocomplete}
                                        />
                                    </Col>
                                )}
                                <Col xs={12} md={2} className="mb-3 no-asterisk">
                                    <FormInputText name="city" control={control} label="City" />
                                </Col>
                                <Col xs={12} md={2} className="mb-3 no-asterisk">
                                    <FormInputText
                                        name="state"
                                        control={control}
                                        label="State"
                                    />
                                </Col>
                                <Col xs={12} md={2} className="mb-3 no-asterisk">
                                    <FormInputText
                                        name="zipcode"
                                        control={control}
                                        label="Zip Code"
                                    />
                                </Col>
                            </Row>
                        )}
                    </Col>
                </Row>
                <Form.Group className="bottom-btn-set mb-5">
                  <ButtonGroup>
                    <CustomButton
                      icon={<Lock />}
                      type="button"
                      className="me-3 update-profile-btn rl-btn-secondary"
                      onClick={toggleModalUpdatePassword}
                    >
                      Change Password
                    </CustomButton>
                    <CustomButton
                      type="submit"
                      className="btn btn-primary rl-btn-primary"
                    >
                      Update
                    </CustomButton>
                  </ButtonGroup>
                </Form.Group>
            </Form>
            <CustomModal
              showConfirmCallToAction={true}
              show={showModalUpdateLogo}
              className="rl-nameupdate-modal rl-custom-modal"
              close={toggleModalLogo}
              footer={false}
              header={true}
              size="md"
              headerTitle="Upload Logo"
            >
              <Modal.Body className="reset-password reset-pwd-modal">
                {/* <Upload className="modal-icon" /> */}
                {/* <Title className="modal-title">Upload Image</Title> */}
                <Form className="form" autoComplete="off">
                  <Form.Group className="mb-3">
                    <ImageUpload
                      getImageURL={logoUpload}
                      modalClosed={toggleModalLogo}
                      type="logo"
                    />
                  </Form.Group>
                </Form>
              </Modal.Body>
            </CustomModal>
            <CustomModal
              showConfirmCallToAction={true}
              show={showModalUpdatePassword}
              close={toggleModalUpdatePassword}
              footer={false}
              header={true}
              headerTitle="Update Password"
              size="sm"
              className="rl-custom-modal"
            >
              <Modal.Body className="reset-password reset-pwd-modal">
                <QuestionCircle className="modal-icon" />
                <Form
                  className="form"
                  autoComplete="off"
                  id="change-password"
                  onSubmit={updatePasswordHandleSubmit(onSubmitUpdatePassword)}
                >
                  <Row className="mb-3">
                    <Col className="form-group text-start rl-asterisk-input">
                      <FormInputText
                        name="old_password"
                        control={updatePasswordControl}
                        label="Old Password"
                        type={passwordOld}
                        endAdornment={
                          <span
                            onClick={togglePasswordOld}
                            className="show-hide-icon"
                          >
                            {eyeOld ? <EyeSlash /> : <Eye />}
                          </span>
                        }
                      />
                    </Col>
                  </Row>
                  <Row className="mb-3">
                    <Col className="form-group text-start rl-asterisk-input">
                      <FormInputText
                        name="new_password"
                        control={updatePasswordControl}
                        label="New Password"
                        type={passwordNew}
                        endAdornment={
                          <span
                            onClick={togglePasswordNew}
                            className="show-hide-icon"
                          >
                            {eyeNew ? <EyeSlash /> : <Eye />}
                          </span>
                        }
                      />
                    </Col>
                  </Row>
                  <Row className="mb-5">
                    <Col className="form-group text-start rl-asterisk-input">
                      <FormInputText
                        name="confirmNewPassword"
                        control={updatePasswordControl}
                        label="Confirm New Password"
                        type={passwordConfirm}
                        endAdornment={
                          <span
                            onClick={togglePasswordConfirm}
                            className="show-hide-icon"
                          >
                            {eyeConfirm ? <EyeSlash /> : <Eye />}
                          </span>
                        }
                      />
                    </Col>
                  </Row>
                  <Row className="mb-4 rl-modal-btn">
                    <Col>
                      <CustomButton
                        type="submit"
                        className="btn btn-primary rl-btn-primary"
                      >
                        Update
                      </CustomButton>
                      <CustomButton
                        className="mx-3 rl-btn-secondary"
                        onClick={() => toggleModalUpdatePassword()}
                      >
                        Cancel
                      </CustomButton>
                    </Col>
                  </Row>
                </Form>
              </Modal.Body>
            </CustomModal>
        </>) : (
            <Spinner />
        )}
    </div>
  );
};

export default AffiliateProfileForm;
