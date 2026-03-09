import React, { Dispatch } from "react";
//hook forms
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  FormUpdateProfile,
  FormUpdateProfilePassword,
  UpdateProfileSchema,
  UpdateProfilePasswordSchema,
} from "./UpdateProfileSchema";
import { BrokerageInfoSchema, FormBrokerageInfo } from "./BrokerageInfoSchema";
//redux
import { RootState } from "../../../redux/store";
import { useDispatch, useSelector } from "react-redux";
import { updatePassword } from "../../../redux/auth/auth.actions";
import { selectUser } from "../../../redux/user/user.selectors";
import { getMarketList } from "../../../redux/market/market.actions";
import { getUserByToken, update } from "../../../redux/user/user.actions";
import { getPackageById } from "../../../redux/plan/plan.actions";
import { getSqftList } from "../../../redux/product/product.actions";

import BrokerageService from "../../../api/brokerage.service";
//modals
import { LocationInfoObject } from "../../../shared/model/Location";
import { UserProfileModel } from "../../../shared/model/UserProfile";
import { MarketModel } from "../../../shared/model/Market";
import { BrokerageModel } from "../../../shared/model/Brokerage";
//utils
import { formatPhoneNumber } from "../../../utils/Validations";
import { transformNameAndIdToOption } from "../../../utils/DropdownOptions";
import { toTitleCase } from "../../../utils/TitleCase";
//const
//ui
import Title from "../../../shared/components/Title/Title";
import CustomButton from "../../../shared/components/Button/CustomButton";
import PlacesSearch from "../../../shared/components/Address/PlacesSearch";
import ImageUpload from "../../../shared/components/ImageUpload/ImageUpload";
import LinkedAccounts from "./LinkedAccounts";
import DiscountCodeList from "../../../admin/pages/ManageUsers/UserProfile/DiscountCodeList";
import OtherContactsList from "../../../admin/pages/ManageUsers/UserProfile/OtherContacts";
import TableSpinner from "../../../shared/components/TableSpinner/TableSpinner";
import CreditCardContainer from "../../components/CreditCard/CardContainer";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import { ErrorMessage } from "@hookform/error-message";
import { FormInputText } from "../../../shared/components/FormComponents/FormInputText";
import { FormInputDropdown } from "../../../shared/components/FormComponents/FormInputDropdown";
import { FormInputAsyncSelect } from "../../../shared/components/FormComponents/FormInputAsyncSelect";
import {
  Col,
  Form,
  Modal,
  Row,
  ButtonGroup,
  Image,
  ListGroup,
} from "react-bootstrap";
import { toast } from "react-toastify";
//icons
import {
  CreditCard,
  Lock,
  PersonFill,
  Upload,
  QuestionCircle,
  EyeSlash,
  Eye,
  X,
} from "react-bootstrap-icons";
import Spinner from "../../../shared/components/Spinner/Spinner";
import PlanServiceVariantList from "../../../admin/pages/Package/PlanServiceVariantList";
import ToastSpinner from "../../../shared/components/ToastSpinner/ToastSpinner";
import { invImageURL } from "../../../utils/TextFormat";

interface UpdateProfileFormProps { }

const UpdateProfileForm: React.FunctionComponent<
  UpdateProfileFormProps
> = () => {
  const dispatch: Dispatch<any> = useDispatch();

  const marketList: MarketModel[] = useSelector(
    (state: RootState) => state.market.marketList
  );
  const selectedUser = useSelector(selectUser);

  // useStates
  const [pageDataLoaded, setPageDataLoaded] = React.useState<boolean>(false);

  const [add, setAdd] = React.useState<LocationInfoObject>();
  const [showAutoComplete, setShowAutocomplete] = React.useState(false);
  const [showModalSeeList, setShowModalSeeList] = React.useState(false);
  const [packs, setPacks] = React.useState([]);

  const [initialState, setInitialState] = React.useState<any>([]);
  const [logoData, setLogoData] = React.useState(null);
  const [headshotData, setHeadshotData] = React.useState(null);
  const [isLoadingPhoto, setIsLoadingPhoto] = React.useState<boolean>(false);
  const [isLoadingPhotoHead, setIsLoadingPhotoHead] =
    React.useState<boolean>(false);
  const [showModalUpdatePassword, setShowModalUpdatePassword] =
    React.useState(false);
  const [showModalUpdateLogo, setShowModalUpdateLogo] = React.useState(false);
  const [showModalUpdateHeadShot, setShowModalUpdateHeadShot] =
    React.useState(false);
  const [showModalCreditCardForm, setShowModalCreditCardForm] =
    React.useState(false);
  const [market, setMarket] = React.useState();
  const [selectedIndex, setSelectedIndex] = React.useState();
  const [marketOptions, setMarketOptions] = React.useState<any>([]);
  // reset password
  const [passwordOld, setPasswordOld] = React.useState("password");
  const [passwordNew, setPasswordNew] = React.useState("password");
  const [passwordConfirm, setPasswordConfirm] = React.useState("password");
  const [eyeConfirm, setEyeConfirm] = React.useState(true);
  const [eyeOld, setEyeOld] = React.useState(true);
  const [eyeNew, setEyeNew] = React.useState(true);
  // hook forms
  const methods = useForm<FormUpdateProfile>({
    resolver: yupResolver(UpdateProfileSchema),
  });
  const {
    handleSubmit,
    control,
    setValue,
    unregister,
    watch,
    formState: { errors },
  } = methods;

  const methodsUpdatePassword = useForm<FormUpdateProfilePassword>({
    resolver: yupResolver(UpdateProfilePasswordSchema),
  });
  const {
    handleSubmit: updatePasswordHandleSubmit,
    control: updatePasswordControl,
  } = methodsUpdatePassword;
  // use watch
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
  const toggleModalUpdatePassword = () => {
    setShowModalUpdatePassword((v) => !v);
  };
  const toggleModalCreditCardForm = () => {
    setShowModalCreditCardForm((v) => !v);
  };
  //logo and headshot
  const toggleModalHeadShot = () => {
    setShowModalUpdateHeadShot((v) => !v);
  };
  const toggleModalLogo = () => {
    setShowModalUpdateLogo((v) => !v);
  };
  // multiple broker Delete Confirmation

  const [showMultipleMarketDeleteModal, setShowMultipleMarketDeleteModal] =
    React.useState(false);
  const toggleModalMultipleMarketDelete = React.useCallback((id) => {
    setShowMultipleMarketDeleteModal((v) => !v);
  }, []);

  // head_shot upload
  const headshotUpload = (headShotURL: string) => {
    setHeadshotData(headShotURL);
    toggleModalHeadShot();
  };

  // logo upload
  const logoUpload = (logoURL: string) => {
    setLogoData(logoURL);
    toggleModalLogo();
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

  const [showModalOtherBrokerage, setShowModalOtherBrokerage] =
    React.useState(false);
  //brokerage other option toggle modal
  const toggleModalOtherBrokerage = () => {
    setShowModalOtherBrokerage((v) => !v);
  };
  const { fields, append, remove, insert } = useFieldArray({
    control,
    name: "test",
  });
  // (other) brokerage
  const methodsBrokerage = useForm<FormBrokerageInfo>({
    resolver: yupResolver(BrokerageInfoSchema),
  });
  const {
    handleSubmit: brokerageHandleSubmit,
    control: brokerageControl,
    setValue: setValueBrokerage,
  } = methodsBrokerage;

  const watchFieldArray = watch("test");

  const updateArrayValue = () => {
    const updatedArray = [
      {
        market: null,
        brokerage: null,
      },
      // Add or modify more array objects as needed
    ];
    setValue("test", updatedArray); // Replace 'yourArrayName' with the name of your array field
  };
  React.useEffect(() => {
    updateArrayValue();
  }, []);
  const controlledFields = fields.map((field, index) => {
    return {
      ...field,
      ...watchFieldArray[index],
    };
  });
  // market dropdown
  React.useEffect(() => {
    if (marketList) {
      const marketOptionsDropDown = transformNameAndIdToOption(marketList);
      setMarketOptions(marketOptionsDropDown);
    }
  }, [marketList]);
  const handleMarketChange = async (e: any, index: any) => {
    setMarket(e.target.value);
    updateField(index, {
      market: e.target.value,
      brokerage: null,
    });
  };

  const updateField = (
    index: any,
    data: any = {
      market: null,
      brokerage: null,
    }
  ) => {
    remove(index);
    insert(parseInt(index), data);
  };

  const handleBrokerChange = async (
    e: any,
    selectedMarket: any,
    index: any
  ) => {
    setMarket(selectedMarket);
    setSelectedIndex(index);
    if (e.label === "Add New") {
      updateField(index, {
        market: selectedMarket,
        brokerage: null,
      });
      setValueBrokerage("name", null);
      toggleModalOtherBrokerage();
      setValueBrokerage("market_id", selectedMarket);
    }
  };
  const handleCancel = () => {
    toggleModalOtherBrokerage();
  };
  const toggleModalSeeList = () => {
    setShowModalSeeList((v) => !v);
  };
  React.useEffect(() => {
    dispatch(getUserByToken());
    dispatch(getMarketList());
    dispatch(getSqftList());
  }, []);

  // set address
  React.useEffect(() => {
    if (add) {
      setValue("address", add.address.formattedAddress);
      setValue("state", add.address.state);
      setValue("city", add.address.city);
      setValue("zip_code", add.address.postalCode);
      setValue("lat", add.coordinates.lat);
      setValue("lng", add.coordinates.lng);
    }
  }, [add]);
  const toggleAutocomplete = React.useCallback(() => {
    setShowAutocomplete((v) => !v);
    unregister("state");
    unregister("city");
    unregister("zip_code");
    unregister("address");
  }, []);

  const cardMetaHandler = (data: any) => {
    // setCardMeta(data);
  };

  // setting selected user data
  React.useEffect(() => {
    if (selectedUser) {
      setValue("email", selectedUser && selectedUser.email);
      setValue("username", selectedUser && selectedUser.username);
      setValue("first_name", selectedUser.first_name);
      setValue("last_name", selectedUser.last_name);
      setValue("phone", selectedUser && selectedUser.phone);
      setValue("photo_filename", selectedUser && selectedUser.photo_filename);
      setValue("logo_filename", selectedUser && selectedUser.logo_filename);
      setValue("address", selectedUser.address);
      setValue("city", selectedUser.city);
      setValue("state", selectedUser.state);
      setValue("zip_code", selectedUser.zip_code);
      setValue("mls_login", selectedUser.mls_login);
      setValue("mls_password", selectedUser.mls_password);
      setValue("website_url", selectedUser.website_url);
      setValue("license_number", selectedUser.license_number);
      setHeadshotData(selectedUser.photo_filename);
      setLogoData(selectedUser.logo_filename);
      // set custom packages
      if (selectedUser && selectedUser.packages) {
        setPacks(selectedUser.packages);
      }

      let updatedMarketBrokerageData = [];

      if (
        selectedUser &&
        selectedUser.brokerages &&
        selectedUser.brokerages.length > 0
      ) {
        selectedUser.brokerages &&
          selectedUser.brokerages.map((brokerage) => {
            updatedMarketBrokerageData.push({
              market: brokerage.market_id,
              brokerage: {
                value: brokerage.id,
                label: brokerage.name + " " + brokerage.email,
              },
            });
          });
        // setSelectedMarketIds(mar);
        // setSelectedBrokerageIds(bro);

        setInitialState(updatedMarketBrokerageData);
        setValue("test", initialState);
      }
      return () => {
        // Code to run after all setValue calls are done
        setPageDataLoaded(true);
      };
    }
  }, [selectedUser]);

 

  const onSubmitUpdatePassword = (data: FormUpdateProfilePassword) => {
    let UpdatePasswordData: any = {
      old_password: data.old_password,
      new_password: data.new_password,
      user_name: selectedUser.username,
    };
    dispatch(updatePassword(UpdatePasswordData));
    toggleModalUpdatePassword();
  };

  // add broker
  const addBroker = (data: BrokerageModel) => {
    return BrokerageService.addBrokerage(data).then(
      async (response) => {
        toast.success(toTitleCase("new brokerage added"));
        await updateField(selectedIndex, {
          market: market,
          brokerage: {
            value: response.data.data.id,
            label: response.data.data.name + " " + response.data.data.email,
          },
        });
        await toggleModalOtherBrokerage();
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

  // package det
  const handleSeeList = (data: any) => {
    dispatch(getPackageById(data.id));
    toggleModalSeeList();
  };

  const onSubmitBrokerage = (data: BrokerageModel) => {
    addBroker(data);
  };
  const containsDuplicates = (array) => {
    if (array.length !== new Set(array).size) {
      return true;
    }
    return false;
  };
  const clearAddress = () => {
    unregister("address");
    setValue("address",""); 
  };

  const onSubmit = async (data: FormUpdateProfile) => {
    toast.dismiss();
    let brokerageArray = [];
    let marketArray = [];
    const filtered = controlledFields.filter((item) => item.market !== null);
    filtered &&
      filtered.map((state) => {
        brokerageArray.push(+state.brokerage.value);
        marketArray.push(+state.market);
      });
    let UpdateData: UserProfileModel = {
      brokerage: brokerageArray,
      photo_filename: headshotData,
      logo_filename: logoData,
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email,
      username: data.email,
      phone: data.phone,
      address: data.address,
      city: data.city,
      state: data.state,
      zip_code: data.zip_code,
      markets: marketArray,
      mls_login: data.mls_login,
      mls_password: data.mls_password,
      website_url: data.website_url,
      license_number: data.license_number
    };
    let regMessage;
    if (containsDuplicates(marketArray)) {
      toast.warning("Duplicate Markets cannot exist...!", { autoClose: false });
    } else {
      try {
        const loadingToastId = toast(
          <ToastSpinner message="Processing..." type="loading" />,
          {
            closeButton: false,
            autoClose: false,
          }
        );
        regMessage = await dispatch(update(UpdateData, selectedUser.id));
        toast.dismiss(loadingToastId);

        if (regMessage && (regMessage === "success") || (regMessage === "Success")) {
          toast.success(
            <ToastSpinner message="Update successful" type="success" />
          );
        } else {
          toast.error(
            <ToastSpinner
              message="Update failed. Please try again."
              type="error"
            />
            , { autoClose: false }            
          );
        }
      } catch (error) {
        console.error(error);
        toast.error(
          <ToastSpinner
            message="An error occurred. Please try again later."
            type="error"
          />
          , { autoClose: false }          
        );
      }
    }
  };

  return (
    <>
      {pageDataLoaded ? (
        <>
          <div className="rl-common-content mb-4 col-12 col-md-7">
            <Form onSubmit={handleSubmit(onSubmit)} className="form col-md-12">
              <Form.Group className="mb-3">
                <Row>
                  <Title
                    icon={<PersonFill />}
                    className="home-subtitle text-start mt-0 mb-5"
                  >
                    <span className="rl-title">Update Profile</span>
                  </Title>
                </Row>
                <div className="rl-updateprofile-img">
                  <div className="rl-updatephoto-img">
                    {headshotData !== null && (
                      <div className="dashboard-row mb-4">
                        {isLoadingPhotoHead ? (
                          <TableSpinner />
                        ) : (
                          <Image src={
                            headshotData ? invImageURL(headshotData) : ""
                          } width="200px" height="100%" />
                        )}
                      </div>
                    )}
                    <div className="mt-4 mb-5">
                      <CustomButton
                        onClick={toggleModalHeadShot}
                        icon={<Upload />}
                      >
                        Upload Headshot
                      </CustomButton>
                    </div>
                  </div>
                  <div className="rl-logo-img">
                    {logoData !== null && (
                      <div className="dashboard-row mb-4">
                        {isLoadingPhoto ? (
                          <TableSpinner />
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
                  </div>
                </div>
              </Form.Group>
              <Form.Group className="mb-3">
                <Row className="mb-3">
                  <Col md={4} xs={12}
                    className="form-group"
                    style={{ display: "none" }}
                  >
                    <FormInputText name="mb" control={control} label="" />
                  </Col>
                  <Col xs={12} md={2} lg={2}
                    className="form-group rl-asterisk-input"
                  >
                    <FormInputText
                      name="first_name"
                      control={control}
                      label="First Name"
                    />
                  </Col>
                  <Col xs={12} md={2} lg={2}
                    className="form-group rl-asterisk-input"
                  >
                    <FormInputText
                      name="last_name"
                      control={control}
                      label="Last Name"
                    />
                  </Col>
                  <Col xs={12} md={3} lg={3}
                    className="form-group rl-asterisk-input"
                  >
                    <FormInputText
                      name="phone"
                      control={control}
                      label="Mobile"
                    />
                  </Col>
                  <Col xs={12} md={5} lg={5}
                    className="form-group rl-asterisk-input"
                  >
                    <FormInputText
                      name="username"
                      control={control}
                      label="Login Email/Username"
                    />
                  </Col>
                </Row>
                <Row>
                  <Col xs={12} md={5} lg={5}
                    className="form-group rl-asterisk-input"
                  >
                    <FormInputText name={'email'} control={control} label={'Account Email'}/>
                  </Col>
                </Row>
              </Form.Group>
              <Form.Group className="mb-1">
                <Row className="rl-dropdown-content">
                  {/* {showAutoComplete ? ( */}
                  <Col
                    xs={12}
                    md={4}
                    className="mb-3 form-group no-asterisk"
                    style={{ display: showAutoComplete ? "block" : "none" }}
                  >
                    <PlacesSearch
                      label="Address"
                      getFormattedAddress={setAdd}
                      type="update-profile-address"
                    />
                    <ErrorMessage errors={errors} name="address" />
                  </Col>

                  <Col xs={12} md={4}
                    className="mb-3 form-group no-asterisk"
                    type="update-profile-address"
                    style={{ display: showAutoComplete ? "none" : "block" }}
                  >
                    <FormInputText
                      name="address"
                      control={control}
                      label="Address"
                      endAdornment={<X onClick={clearAddress}/>}
                      endAdornmentOnclick={toggleAutocomplete}
                    />
                  </Col>

                  <Col xs={12} md={2}
                    className="mb-3 form-group no-asterisk"
                  >
                    <FormInputText name="city" control={control} label="City" />
                  </Col>
                  <Col xs={12} md={2}
                    className="mb-3 form-group no-asterisk"
                  >
                    <FormInputText
                      name="state"
                      control={control}
                      label="State"
                    />
                  </Col>
                  <Col xs={12} md={2}
                    className="mb-3 form-group no-asterisk"
                  >
                    <FormInputText name="zip_code" control={control} label="Zip Code"/>
                  </Col>
                </Row>
                <Row>
                  <Col md={6}>
                    <FormInputText name={'website_url'} control={control} label="Website Url" />
                  </Col>
                  <Col md={4}>
                    <FormInputText name={'license_number'} control={control} label="License Number" />
                  </Col>
                </Row>
              </Form.Group>

              {controlledFields.map((field, index) => {
                return (
                  <div className="mb-1">
                    <Row key={field.id}>
                      <Col xs={12} md={4}
                        className="form-group rl-dropdown-content rl-dropdown-multilist rl-select-noinput"
                      >
                        <FormInputDropdown
                          placeholder="Assign Market"
                          name={`test.${index}.market` as const}
                          control={control}
                          label="Select Market"
                          options={marketOptions}
                          setValue={setValue}
                          customOnChange={(e) => handleMarketChange(e, index)}
                          defaultValue=""
                          showEndAdornment={false}
                        />
                      </Col>
                      <Col xs={12} md={4}
                        className="form-group rl-dropdown-content rl-dropdown-option rl-dropdown-custom select-agent rl-dropdown-select rl-brokerage-input"
                      >
                        <FormInputAsyncSelect
                          placeholder="Select Brokerage"
                          name={`test.${index}.brokerage` as const}
                          customOnChange={(e) =>
                            handleBrokerChange(
                              e,
                              watchFieldArray[index].market,
                              index
                            )
                          }
                          showEndAdornment={false}
                          control={control}
                          filter={{
                            marketId: watchFieldArray[index].market,
                          }}
                          type="withBrokerageOther"
                          label="Brokerage - Choose other if not listed"
                          disabled={
                            watchFieldArray[index].market === null ||
                            watchFieldArray[index].market === ""
                          }
                        />
                      </Col>
                      {!(controlledFields.length < 2) &&
                        controlledFields.length > 1 && (
                          <Col xs={12} md={2} className="rl-mt-5 rl-market-btn">
                            <CustomButton
                              type="button"
                              className="rl-btn-primary"
                              onClick={() => remove(index)}
                            >
                              Delete
                            </CustomButton>
                          </Col>
                        )}
                      {!(
                        watchFieldArray[index].brokerage === null ||
                        watchFieldArray[index].brokerage === ""
                      ) &&
                        index === controlledFields.length - 1 && (
                          <Col xs={12} md={2} className="rl-mt-5 rl-market-btn">
                            <CustomButton
                              type="button"
                              className="rl-btn-primary"
                              onClick={() =>
                                append({
                                  market: null,
                                  brokerage: null,
                                })
                              }
                            >
                              Add
                            </CustomButton>
                          </Col>
                        )}
                    </Row>
                  </div>
                );
              })}

              <Form.Group className="mb-3">
                <Row>
                  <Col md={4} className="form-group no-asterisk">
                    <FormInputText
                      name="mls_login"
                      control={control}
                      label="MLS Login"
                    />
                  </Col>
                  <Col md={4} className="form-group no-asterisk">
                    <FormInputText
                      name="mls_password"
                      control={control}
                      label="MLS Password"
                    />
                  </Col>
                </Row>
              </Form.Group>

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
                  {/* <CustomButton
                    icon={<CreditCard />}
                    type="button"
                    className="me-3 update-profile-btn rl-btn-secondary"
                    onClick={toggleModalCreditCardForm}
                  >
                    Update Credit Card
                  </CustomButton> */}
                  <CustomButton
                    type="submit"
                    className="btn btn-primary rl-btn-primary"
                  >
                    Update
                  </CustomButton>
                </ButtonGroup>
              </Form.Group>
            </Form>
          </div>
          {/* linked acc */}
          <div className="mt-0 rl-table">
            <LinkedAccounts currentUserId={selectedUser && selectedUser.id} />
          </div>
          {/* other contacts */}
          <div className="mt-3 rl-table">
            <OtherContactsList
              userType={"Agent"}
              userId={selectedUser && selectedUser.id}
              userEmail={selectedUser && selectedUser.email}
            />{" "}
          </div>

          <Row className="mt-3 rl-table">
            {/* discount codes */}
            <Col md={6}>
              <Title className="admin-subtitle mb-1">Discount Codes</Title>
              {selectedUser && (
                <Row className="rl-admin-table rl-custom-pagination">
                  <Col className="mt-2 mb-3">
                    {selectedUser.discount &&
                      selectedUser.discount.length > 0 ? (
                      <DiscountCodeList
                        type="update_profile"
                        discountData={selectedUser.discount}
                      />
                    ) : (
                      <div className="rl-nodata-content">
                        <p>no discount codes data available</p>
                      </div>
                    )}
                  </Col>
                </Row>
              )}
            </Col>
            {/* custom packages */}
            <Col md={6}>
              {/* Add a widget */}
              <Title className="admin-subtitle mb-1">Custom Packages</Title>
              {packs && packs.length > 0 ? (
                <ListGroup
                  as="ol"
                  className="order-total rl-packages rl-custom-package-table rl-admin-table"
                >
                  {selectedUser.packages &&
                    selectedUser.packages.map((item: any, index: number) => {
                      return (
                        <>
                          <ListGroup>
                            <ListGroup.Item
                              key={index}
                              as="li"
                              className="d-flex justify-content-between align-items-start rl-total-package"
                            >
                              <div className="col-md-3 me-auto rl-packages__name">
                                <strong>{item.name}</strong>
                              </div>

                              <div className="col-md-4 me-auto rl-packages__name">
                                <strong>{item.package_type?.name}</strong>
                              </div>
                              <span className="rl-table-icon rl-table-seelist">
                                <CustomButton
                                  onClick={() => handleSeeList(item)}
                                >
                                  See List
                                </CustomButton>
                              </span>
                            </ListGroup.Item>
                          </ListGroup>
                        </>
                      );
                    })}
                </ListGroup>
              ) : (
                <div className="rl-nodata-content">
                  <p>no custom packages data available</p>
                </div>
              )}
            </Col>
          </Row>
        </>
      ) : (
        <Spinner />
      )}
      {/* Modal for change password */}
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
      {/* credit card */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showModalCreditCardForm}
        close={toggleModalCreditCardForm}
        footer={false}
        header={true}
        headerTitle="Preferred Credit Card"
        size="lg"
        className="rl-custom-modal rl-paymentmethod-modal rl-profile-payment-modal"
      >
        <Modal.Body className="reset-password reset-pwd-modal">
          {/*  */}

          <CreditCardContainer
            from="update-profile"
            onSubmitDefault={toggleModalCreditCardForm}
            onCancel={toggleModalCreditCardForm}
          />
        </Modal.Body>
      </CustomModal>
      {/* See List */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showModalSeeList}
        close={toggleModalSeeList}
        footer={false}
        header={true}
        size="lg"
      // className="rl-custom-modal"
      >
        <Modal.Body>
          <PlanServiceVariantList editable={false} />
        </Modal.Body>
      </CustomModal>
      {/* Modal for change Logo */}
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
      {/* upload HeadShot */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showModalUpdateHeadShot}
        close={toggleModalHeadShot}
        footer={false}
        header={true}
        className="rl-nameupdate-modal rl-custom-modal"
        size="md"
        headerTitle="Upload Headshot"
      >
        <Modal.Body className="reset-password reset-pwd-modal">
          {/* <Upload className="modal-icon" />
        <Title className="modal-title">Upload Image</Title> */}
          <Form className="form" autoComplete="off">
            <Form.Group className="mb-3">
              <ImageUpload
                getImageURL={headshotUpload}
                type="headshot"
                modalClosed={toggleModalHeadShot}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
      </CustomModal>
      {/* delete confirmation */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showMultipleMarketDeleteModal}
        close={toggleModalMultipleMarketDelete}
        footer={false}
        header={true}
        className="rl-custom-modal rl-confirm-modal"
        headerTitle="Confirm Delete"
        size="sm"
      >
        <Modal.Body className="reset-password rl-modal rl-template-modal">
          {/* <Title className="modal-title mt-1">ADD MARKET</Title> */}
          <form>
            <Row>
              <span>Are you sure you want to delete this ?</span>
            </Row>
            <Row className="mb-4 mt-4 rl-modal-btn">
              <ButtonGroup className="my-1">
                <CustomButton
                  // onClick={() => handleDeleteMarket(deleteMultipleMarketId)}
                  className="btn btn-primary mx-2"
                >
                  Delete
                </CustomButton>
                <CustomButton
                  className="rl-btn-secondary btn btn-cancel mx-2"
                  onClick={toggleModalMultipleMarketDelete}
                >
                  Cancel
                </CustomButton>
              </ButtonGroup>
            </Row>
          </form>
        </Modal.Body>
      </CustomModal>
      {/* Modal when other is chosen for brokerage */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showModalOtherBrokerage}
        close={toggleModalOtherBrokerage}
        footer={false}
        header={true}
        headerTitle="BROKERAGE INFO"
        size="sm"
        className="rl-custom-modal"
      >
        <Modal.Body className="reset-password ">
          <Form
            onSubmit={brokerageHandleSubmit(onSubmitBrokerage)}
            className="form mb-4"
          >
            <Row className="mb-3">
              <Col className="form-group rl-asterisk-input text-start">
                <FormInputText
                  name="name"
                  control={brokerageControl}
                  label="Brokerage"
                />
              </Col>
            </Row>
            <Row className="mb-3">
              <Col className="form-group text-start rl-select-noinput form-group rl-dropdown-content rl-dropdown-multilist rl-select-noinput">
                <FormInputDropdown
                  disabled={true}
                  // from="MultiB"
                  placeholder="Assign Market"
                  name="market_id"
                  control={brokerageControl}
                  label="Select Market"
                  options={marketOptions}
                  setValue={setValueBrokerage}
                  showEndAdornment={false}
                />
              </Col>
            </Row>
            <Row className="mx-4 rl-modal-btn">
              <Col md={12} className="rl-button-group ">
                <CustomButton type="submit" className="rl-btn-primary mx-2">
                  Save
                </CustomButton>
                <CustomButton
                  // type="submit"
                  className="rl-btn-secondary"
                  onClick={() => handleCancel()}
                >
                  Cancel
                </CustomButton>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
      </CustomModal>
    </>
  );
};

export default UpdateProfileForm;
