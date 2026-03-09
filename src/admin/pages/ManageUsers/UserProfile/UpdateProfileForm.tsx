import React, { Dispatch } from "react";
import { useLocation, useNavigate } from "react-router-dom";
// hook-forms
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { FormUserProfile, UserProfileSchema } from "./UserProfileSchema";
import {
  BrokerageInfoSchema,
  FormBrokerageInfo,
} from "../../../../client/pages/UpdateProfile/BrokerageInfoSchema";
// redux
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../../redux/store";
import {
  getBrokerageById,
  getCustomerLinkedAccountById,
  getLinkedSubAccountList,
  getUserById,
  getTitleCompanyById,
  resetUserState,
  updateUserByAdmin,
  addBrokerage,
  addTitleCompany,
  createCustomerByAdmin,
  editTitleCompany,
  updateBrokerByAdmin,
} from "../../../../redux/user/user.actions";
import {
  selectLinkAccounts,
  selectLinkSubAccounts,
} from "../../../../redux/user/user.selectors";
import { selectCurrentUserRole } from "../../../../redux/auth/auth.selectors";
import BrokerageService from "../../../../api/brokerage.service";
import { getPackageById } from "../../../../redux/plan/plan.actions";
// utils
import { formatName } from "../../../../utils/Split";
import {
  addUnderscore, invImageURL,
  makeUpperCaseAfterCommas,
  numsOnly,
  removeUnderscore,
} from "../../../../utils/TextFormat";
import {
  intentTypeOptions,
  notificationTypeOptions,
} from "../../../../constants/Consts";
import { transformNameAndIdToOption } from "../../../../utils/DropdownOptions";
import { formatPhoneNumber } from "../../../../utils/Validations";
import { toTitleCase } from "../../../../utils/TitleCase";
// model
import { UserProfileModel } from "../../../../shared/model/UserProfile";
import { MarketModel } from "../../../../shared/model/Market";
import { LocationInfoObject } from "../../../../shared/model/Location";
import { BrokerageModel } from "../../../../shared/model/Brokerage";
// ui
import PlacesSearch from "../../../../shared/components/Address/PlacesSearch";
import Spinner from "../../../../shared/components/Spinner/Spinner";
import Avatar from "../../../../shared/components/Avatar/Avatar";
import { CustomModal } from "../../../../shared/components/Modal/CustomModal";
import ImageUpload from "../../../../shared/components/ImageUpload/ImageUpload";
import CustomButton from "../../../../shared/components/Button/CustomButton";
import Title from "../../../../shared/components/Title/Title";
import OtherContactsList from "./OtherContacts";
import DiscountCodeList from "./DiscountCodeList";
import LinkedAccountsList from "./LinkedAccounts";
import AgentList from "./AgentList";
import { FormInputText } from "../../../../shared/components/FormComponents/FormInputText";
import { FormInputSwitch } from "../../../../shared/components/FormComponents/FormInputSwitch";
import { FormInputDropdown } from "../../../../shared/components/FormComponents/FormInputDropdown";
import { FormInputCheckBoxMulti } from "../../../../shared/components/FormComponents/FormInputChecBoxMulti";
import { FormInputAsyncSelect } from "../../../../shared/components/FormComponents/FormInputAsyncSelect";
import PlanServiceVariantList from "../../Package/PlanServiceVariantList";
import { Grid } from "@mui/material";
import { Row, Col, ButtonGroup, Form, Modal, ListGroup } from "react-bootstrap";
// icons
import { Eye, EyeSlash, PencilFill, X } from "react-bootstrap-icons";
import { toast } from "react-toastify";
import { UserSchema } from "./UserSchema";

interface UserProfileProps { }

const UserProfile: React.FunctionComponent<UserProfileProps> = () => {
  // navigate
  let navigate = useNavigate();
  const location = useLocation();
  const [userType, setUserType] = React.useState("");
  const [isEdit, setIsEdit] = React.useState<boolean>();

  // store
  const dispatch: Dispatch<any> = useDispatch();

  const selectedUser: UserProfileModel = useSelector(
    (state: RootState) => state.user.user
  );

  const marketList: MarketModel[] = useSelector(
    (state: RootState) => state.market.marketList
  );

  const adminRole = useSelector(selectCurrentUserRole);
  const linkedAccountList = useSelector(selectLinkAccounts);
  const linkedSubAccountList = useSelector(selectLinkSubAccounts);

  // hook-forms
  const methods = useForm<FormUserProfile>({
    resolver: yupResolver(UserSchema(userType, isEdit)),
  });
  const { handleSubmit, control, reset, setValue, getValues, watch } = methods;

  const { fields, append, remove, insert } = useFieldArray({
    control,
    name: "test",
  });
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

  const pathIndex = location.pathname.split("/").pop();
  // page rendered and data loaded
  const [pageDataLoaded, setPageDataLoaded] = React.useState<boolean>(false);
  const [add, setAdd] = React.useState<LocationInfoObject>();
  // user type

  // market-broker initial state
  const [initialState, setInitialState] = React.useState<any>([]);
  const [selectedIndex, setSelectedIndex] = React.useState();
  // market
  const [marketOptions, setMarketOptions] = React.useState<any>([]);
  const [market, setMarket] = React.useState();
  // broker
  const [showModalOtherBrokerage, setShowModalOtherBrokerage] =
    React.useState(false);
  const toggleModalOtherBrokerage = () => {
    setShowModalOtherBrokerage((v) => !v);
  };
  // password-toggling
  const [password, setPassword] = React.useState("password");
  const togglePassword = () => {
    setPassword(password === "password" ? "text" : "password");
  };
  // logos and head_shots
  const [logoData, setLogoData] = React.useState(
    "https://rocket-staging.s3.us-west-1.amazonaws.com/9c62ebb6a8a44c5bee81b6151978342eblob"
  );
  const [headshotData, setHeadshotData] = React.useState(
    "https://rocket-staging.s3.us-west-1.amazonaws.com/20138f450cc809a82889b0c04cead9f9.png"
  );
  const [iconData, setIconData] = React.useState(
    "https://rocket-staging.s3.us-west-1.amazonaws.com/20138f450cc809a82889b0c04cead9f9.png"
  );

  const [showUploadHeadShotModal, setShowUploadHeadShotModal] =
    React.useState(false);
  const toggleModalUploadHeadShot = React.useCallback(() => {
    setShowUploadHeadShotModal((v) => !v);
  }, []);

  const [showUploadLogoModal, setShowUploadLogoModal] = React.useState(false);
  const toggleModalUploadLogo = React.useCallback(() => {
    setShowUploadLogoModal((v) => !v);
  }, []);

  const [showUploadIconModal, setShowUploadIconModal] = React.useState(false);
  const toggleModalUploadIcon = React.useCallback(() => {
    setShowUploadIconModal((v) => !v);
  }, []);

  // notification
  const [firstIndexOtherData, setFirstIndexOtherData] = React.useState<any>();
  const [intentLabelArray, setIntentLabelArray] = React.useState<any>([]);

  //  auto-complete toggling
  const [showAutoComplete, setShowAutocomplete] = React.useState(false);
  const toggleAutocomplete = React.useCallback(() => {
    setShowAutocomplete((v) => !v);
  }, []);

  // custom_packages

  const [showModalSeeList, setShowModalSeeList] = React.useState(false);
  const toggleModalSeeList = () => {
    setShowModalSeeList((v) => !v);
  };

  // helper function to set initial user state
  const setInitialUserState = (userType, getDataFn) => {
    setUserType(userType);
    if (+pathIndex > 0) {
      setIsEdit(true);

      getDataFn();
    } else {
      setIsEdit(false);

      setShowAutocomplete(true);
      setPageDataLoaded(true);
    }
  };

  //  clean up
  React.useEffect(() => {
    return () => {
      reset();
      dispatch(resetUserState());
    };
  }, []);

  // set user-type
  React.useEffect(() => {
    if (
      location.pathname.includes("/manage-user/") ||
      location.pathname.includes("agent")
    ) {
      setInitialUserState("Agent", () => {
        handleAgentNotEdit();
        dispatch(getUserById(+pathIndex));
        dispatch(getCustomerLinkedAccountById(+pathIndex));
        dispatch(getLinkedSubAccountList(+pathIndex));
      });
    } else if (
      location.pathname.includes("/manage-brokerage/") ||
      location.pathname.includes("brokerage")
    ) {
      setInitialUserState("Brokerage", () => {
        dispatch(getBrokerageById(pathIndex));
      });
    } else if (
      location.pathname.includes("/manage-title-company/") ||
      location.pathname.includes("title-company")
    ) {
      setInitialUserState("Title Company", () => {
        dispatch(getTitleCompanyById(pathIndex));
      });
    }
  }, [location.pathname]);

  // intent-handler
  const intentHandler = async (data) => {
    const result = [];
    let intentSplitValues = data.email_intent.split(",");
    intentSplitValues.map((item) => {
      result.push(makeUpperCaseAfterCommas(removeUnderscore(item)));
    });
    setValue("type", data?.contactEmail?.email_type);
    await setIntentLabelArray(result), setFirstIndexOtherData(data);
  };

  const updateMarketBrokerageData = (brokerages) => {
    const updatedMarketBrokerageData = brokerages.map((brokerage) => ({
      market: brokerage.market_id,
      brokerage: {
        value: brokerage.id,
        label: `${brokerage.name} ${brokerage.email}`,
      },
    }));

    setInitialState(updatedMarketBrokerageData);
    setValue("test", updatedMarketBrokerageData);
  };

  React.useEffect(() => {
    if (selectedUser && isEdit) {
      setValue("phone", selectedUser.phone);
      setValue("address", selectedUser.address);
      if (!selectedUser.address) {
        setShowAutocomplete(true);
      }
      setValue("city", selectedUser.city);
      setValue("state", selectedUser.state);
      setValue("zip_code", selectedUser.zip_code);
      setValue("email", selectedUser.email);
      setValue("intent", ["billing"]);
      // type
      setValue("type", firstIndexOtherData?.contactEmail?.email_type);
      setValue("intent", intentLabelArray);

      if (userType === "Agent") {
        handleAgentEdit(selectedUser);
      } else if (userType === "Brokerage") {
        handleBrokerageData(selectedUser);
      } else if (userType === "Title Company") {
        handleTitleCompanyData(selectedUser);
      }
      setPageDataLoaded(true);
    }
  }, [selectedUser, isEdit]);

  const handleAgentEdit = (selectedUser) => {
    const brokerage = {
      label: selectedUser.brokerage?.name,
      value: selectedUser.brokerage?.id,
    };
    const ActiveStatus = selectedUser.is_deleted === 0;

    setValue("first_name", selectedUser.first_name);
    setValue("last_name", selectedUser.last_name);
    setValue("is_deleted", ActiveStatus);
    setValue("is_invoice_customer", selectedUser.is_invoice_customer);
    setValue("brokerage", brokerage);
    setValue("photo_filename", selectedUser?.photo_filename);
    setHeadshotData(selectedUser?.photo_filename);
    setValue("logo_filename", selectedUser?.logo_filename);
    setLogoData(selectedUser?.logo_filename);
    if (selectedUser?.brokerages.length > 0) {
      updateMarketBrokerageData(selectedUser.brokerages);
    }
  };

  const handleAgentNotEdit = () => {
    setInitialState([
      {
        market: null,
        brokerage: null,
      },
    ]);
    setValue("test", initialState);
  };

  const handleBrokerageData = (selectedBroker) => {
    setValue(
      "first_name",
      selectedBroker.contactBrokerageEmail.length > 0
        ? selectedBroker.contactBrokerageEmail[
          selectedBroker.contactBrokerageEmail.length - 1
        ].contactEmail.contact.first_name
        : null
    );
    setValue(
      "last_name",
      selectedBroker.contactBrokerageEmail.length > 0
        ? selectedBroker.contactBrokerageEmail[
          selectedBroker.contactBrokerageEmail.length - 1
        ].contactEmail.contact.last_name
        : null
    );
    setValue("name", selectedBroker.name);
    setValue("markets", selectedBroker.market_id);
    setValue("icon", selectedBroker.icon);
    setIconData(selectedBroker?.icon);

    // Handle other brokerage-specific values
  };

  const handleTitleCompanyData = (selectedTitleCompany) => {
    setValue("name", selectedTitleCompany.name);
    setValue("markets", selectedTitleCompany.market_id);
    setValue("icon", selectedTitleCompany.icon);
    setIconData(selectedTitleCompany?.icon);
    // Handle other title company-specific values
  };

  // set address
  React.useEffect(() => {
    if (add) {
      setShowAutocomplete(false);
      setValue("address", add.address.formattedAddress);
      setValue("state", add.address.state);
      setValue("city", add.address.city);
      setValue("zip_code", add.address.postalCode);
      setValue("lat", add.coordinates.lat);
      setValue("lng", add.coordinates.lng);
    } else {
      setValue("address", null);
      setValue("state", null);
      setValue("city", null);
      setValue("zip_code", null);
      setValue("lat", null);
      setValue("lng", null);
    }
  }, [add]);

  // head_shot upload
  const headshotUpload = (headShotURL: string) => {
    setHeadshotData(headShotURL);
    toggleModalUploadHeadShot();
  };

  // logo upload
  const logoUpload = (logoURL: string) => {
    setLogoData(logoURL);
    toggleModalUploadLogo();
  };

  // icon upload
  const iconUpload = (iconURL: string) => {
    setIconData(iconURL);
    toggleModalUploadIcon();
  };

  // custom_package
  const handleSeeList = (data: any) => {
    dispatch(getPackageById(data.id));
    toggleModalSeeList();
  };

  const watchFieldArray = watch("test");
  let watchFieldArrayMarket;
  const updateArrayValue = () => {
    const updatedArray = [
      {
        market: null,
        brokerage: null,
      },
      // Add or modify more array objects as needed
    ];
    setValue("test", updatedArray);
  };

  React.useEffect(() => {
    updateArrayValue();
  }, []);

  const controlledFields =
    fields.length > 0 &&
    fields &&
    watchFieldArray &&
    watchFieldArray.length > 0 &&
    fields.map((field, index) => {
      return {
        ...field,
        ...watchFieldArray[index],
      };
    });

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

  // market dropdown
  React.useEffect(() => {
    if (marketList) {
      const marketOptionsDropDown = transformNameAndIdToOption(marketList);
      setMarketOptions(marketOptionsDropDown);
    }
  }, [marketList]);

  const handleMarketChange = async (e: any, index?: any) => {
    setMarket(e.target.value);
    updateField(index, {
      market: e.target.value,
      brokerage: null,
    });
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
  // check for duplicate markets
  const containsDuplicates = (array) => {
    if (array.length !== new Set(array).size) {
      return true;
    }
    return false;
  };
  // submit other brokerage
  const addBroker = (data: BrokerageModel) => {
    return BrokerageService.addBrokerage(data).then(
      async (response) => {
        toast.success(toTitleCase("new brokerage added"));
        updateField(selectedIndex, {
          market: market,
          brokerage: {
            value: response.data.data.id,
            label: response.data.data.name + " " + response.data.data.email,
          },
        });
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
  // on submit brokerage new
  const onSubmitBrokerage = (data: BrokerageModel) => {
    toast.dismiss();
    addBroker(data);
  };

  const onSubmit = async (data: FormUserProfile) => {
    toast.dismiss();
    let intentUpdate: any = "";
    let intentUpdateArr: string[] = [];
    let bro = [];
    let mar = [];
    let isDeleted;
    if (data.is_deleted === true) {
      isDeleted = 0;
    } else {
      isDeleted = 1;
    }
    if (userType === "Agent") {
      const filtered = controlledFields.filter((item) => item.market !== null);
      filtered &&
        filtered.map((state) => {
          bro.push(+state.brokerage.value);
          mar.push(+state.market);
        });
    } else {
      bro.push(data.markets);
    }

    data.intent &&
      data.intent.map((intent: any) => {
        return intentUpdateArr.push(addUnderscore(intent));
      });
    intentUpdate = intentUpdateArr.join();

    let ProfileDataData: UserProfileModel;

    ProfileDataData = {
      is_deleted: isDeleted,
      photo_filename: headshotData,
      logo_filename: logoData,
      icon: iconData,
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email,
      username: data.email,
      phone: numsOnly(numsOnly(data.phone)),
      address: data.address,
      customer_email_id: firstIndexOtherData && firstIndexOtherData.id,
      email_contact_id:
        firstIndexOtherData && firstIndexOtherData.contactEmail.id,
      contact_id:
        firstIndexOtherData && firstIndexOtherData.contactEmail.contact_id,
      city: data.city,
      state: data.state,
      intent: intentUpdate,
      type: data.type,
      zip_code: data.zip_code,
      name: data.name,
      brokerage: bro,
      markets: mar,
      market_id: data.markets,
      is_invoice_customer: data.is_invoice_customer
    };
    if (data.password_hash !== null) {
      ProfileDataData.password_hash = data.password_hash;
    }

    // on submit helper
    const handleAgentCase = async () => {
      if (containsDuplicates(mar)) {
        toast.warning("Duplicate Markets cannot exist...!", { autoClose: false });
      } else {
        const action = isEdit
          ? updateUserByAdmin(ProfileDataData, +pathIndex)
          : createCustomerByAdmin(ProfileDataData);

        try {
          await dispatch(action);
          await navigate(-1);
        } catch (error) {
          // Handle failure or unexpected errors
          toast.warning(error, { autoClose: false });
        }
      }
    };

    const handleBrokerageCase = async () => {
      const action = isEdit
        ? updateBrokerByAdmin(ProfileDataData, +pathIndex)
        : addBrokerage(ProfileDataData);

      try {
        await dispatch(action);
        await navigate(-1);
      } catch (error) {
        // Handle failure or unexpected errors
        toast.warning(error, { autoClose: false });
        throw new Error(error);
      }
    };

    const handleTitleCompanyCase = async () => {
      if (!isEdit) {
        ProfileDataData.intent = undefined;
        ProfileDataData.zip_code = undefined;
      }

      const action = isEdit
        ? editTitleCompany(ProfileDataData, +pathIndex)
        : addTitleCompany(ProfileDataData);

      try {
        dispatch(action);
        navigate(-1);
      } catch (error) {
        // Handle failure or unexpected errors
        toast.warning(error, { autoClose: false });
      }
    };

    switch (userType) {
      case "Agent":
        await handleAgentCase();
        break;
      case "Brokerage":
        await handleBrokerageCase();
        break;
      case "Title Company":
        await handleTitleCompanyCase();
        break;
    }
  };

  const handleAddDiscountCodeButton = () => {
    navigate(
      `/admin/discount-codes/manage-discount-code/0&userId=${+pathIndex}&userType=${userType}`
    );
    window.location.reload();
  };

  return (
    <div className="rl-custom-form rl-admin-form-bg rl-userform-section">
      {pageDataLoaded ? (
        <>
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
                      {isEdit ? "Update" : "Create"} {userType} {"Profile"}
                    </h1>
                  </Col>
                </Row>
                {isEdit ? (
                  <Row>
                    <Col
                      md="auto"
                      className="admin-avatar rl-user-profile me-4"
                    >
                      <div
                        className="rl-update-userimg"
                        onClick={
                          userType === "Agent"
                            ? toggleModalUploadHeadShot
                            : toggleModalUploadIcon
                        }
                      >
                        {userType === "Agent" ? (
                          <>
                            <CustomButton icon={<PencilFill />} />
                            <Avatar image={headshotData ? invImageURL(headshotData) : "https://rocket-staging.s3.us-west-1.amazonaws.com/20138f450cc809a82889b0c04cead9f9.png" } name={""} />
                          </>
                        ) : (
                          <>
                            <CustomButton icon={<PencilFill />} />
                            <Avatar image={invImageURL(iconData)} name={""} />
                          </>
                        )}
                      </div>
                    </Col>
                    {userType === "Agent" && (
                      <Col md="auto" className="admin-avatar rl-user-logo">
                        <div
                          className="rl-update-userimg"
                          onClick={toggleModalUploadLogo}
                        >
                          <>
                            <CustomButton icon={<PencilFill />} />
                            <Avatar image={logoData ? invImageURL(logoData) : ""} name={""} />
                          </>
                        </div>
                      </Col>
                    )}
                  </Row>
                ) : null}
                <Row>
                  {(userType === "Brokerage" ||
                    userType === "Title Company") && (
                      <Row className="brokerage-block mt-4">
                        <Col className="form-group rl-asterisk-input">
                          <FormInputText
                            name="name"
                            control={control}
                            label={
                              userType === "Brokerage"
                                ? "Brokerage Name"
                                : "Title Company Name"
                            }
                          />
                        </Col>
                        <Col className="form-group rl-dropdown-content rl-select-noinput rl-asterisk-input">
                          <FormInputDropdown
                            placeholder="Assign Market"
                            name="markets"
                            control={control}
                            label="Select Market"
                            options={marketOptions}
                            setValue={setValue}
                            customOnChange={(e) => handleMarketChange(e)}
                          />
                        </Col>
                      </Row>
                    )}

                  <Row>
                    <Col
                      className={
                        userType === "Agent"
                          ? `form-group rl-asterisk-input mb-5`
                          : `form-group`
                      }
                    >
                    { userType !== "Title Company" &&  <FormInputText
                        name="first_name"
                        control={control}
                        label="First Name"
                      />}
                    </Col>
                    <Col
                      className={
                        userType === "Agent"
                          ? `form-group rl-asterisk-input mb-5`
                          : `form-group`
                      }
                    >
                   {  userType !== "Title Company" &&  <FormInputText
                        name="last_name"
                        control={control}
                        label="Last Name"
                      />}
                    </Col>
                  </Row>

                  {userType === "Agent" && (
                    <Row>
                      {controlledFields &&
                        controlledFields.map((field, index) => {
                          watchFieldArrayMarket = watch(`test.${index}.market`);
                          return (
                            <Row key={field.id}>
                              <Col
                                xs={12}
                                md={4}
                                className="form-group rl-dropdown-content rl-dropdown-multilist rl-select-noinput"
                              >
                                <FormInputDropdown
                                  placeholder="Assign Market"
                                  name={`test.${index}.market` as const}
                                  control={control}
                                  label="Select Market"
                                  options={marketOptions}
                                  setValue={setValue}
                                  customOnChange={(e) =>
                                    handleMarketChange(e, index)
                                  }
                                  defaultValue=""
                                  showEndAdornment={false}
                                />
                              </Col>
                              <Col
                                xs={12}
                                md={4}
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
                                  control={control}
                                  filter={{
                                    marketId: watchFieldArray[index].market,
                                  }}
                                  type="withBrokerageOther"
                                  label="Brokerage - Choose other if not listed"
                                  showEndAdornment={false}
                                  disabled={
                                    watchFieldArray[index].market === null ||
                                    watchFieldArray[index].market === ""
                                  }
                                />
                              </Col>
                              {!(controlledFields.length < 2) &&
                                controlledFields.length > 1 && (
                                  <Col
                                    xs={12}
                                    md={2}
                                    className="rl-mt-5 rl-market-btn"
                                  >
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
                                  <Col
                                    xs={12}
                                    md={2}
                                    className="rl-mt-5 rl-market-btn"
                                  >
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
                          );
                        })}
                    </Row>
                  )}
                </Row>

                <Row className="mb-4">
                  {userType === "Agent" ? (
                    <Col className={`form-group rl-asterisk-input`}>
                      <FormInputText
                        name="phone"
                        control={control}
                        label="Contact Phone"
                      />
                    </Col>
                  ) : (
                    <Col className={`form-group`}>
                      <FormInputText
                        name="phone"
                        control={control}
                        label="Contact Phone"
                      />
                    </Col>
                  )}

                  <Col
                    className={`form-group ${userType === "Agent" ? "rl-asterisk-input" : ""
                      }`}
                  >
                    <FormInputText
                      name="email"
                      control={control}
                      label={"Email"}
                    />
                  </Col>

                  {userType === "Agent" && (
                    <Col className="form-group rl-asterisk-input">
                      <FormInputText
                        name="password_hash"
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
                    </Col>
                  )}
                </Row>

                {userType !== 'Brokerage' && (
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
                      <Col xs={12} md={2} className="mb-3">
                        <FormInputText name="city" control={control} label="City" />
                      </Col>
                      <Col xs={12} md={2} className="mb-3">
                        <FormInputText
                            name="state"
                            control={control}
                            label="State"
                        />
                      </Col>
                      <Col xs={12} md={2} className="mb-3">
                        <FormInputText
                            name="zip_code"
                            control={control}
                            label="Zip Code"
                        />
                      </Col>
                    </Row>
                )}


                {userType !== 'Brokerage' && (
                    <Row className="rl-brokerage-block mb-5">
                      <Col
                          md={4}
                          className="form-group rl-dropdown-content rl-c-dropdown rl-select-noinput"
                      >
                        <FormInputDropdown
                            placeholder="Select Type"
                            name="type"
                            control={control}
                            label="Type"
                            options={notificationTypeOptions}
                            setValue={setValue}
                        />
                      </Col>

                      <Col
                          md={4}
                          className={`form-group rl-dropdown-content rl-dropdown-multilist rl-select-noinput rl-intents-input rl-no-required`}
                      >
                        {intentLabelArray && (
                            <FormInputCheckBoxMulti
                                key={JSON.stringify(intentLabelArray)}
                                name="intent"
                                label="Intent(s)"
                                className="rl-intent"
                                control={control}
                                options={intentTypeOptions}
                                displayValue="label"
                                placeholder=""
                                setValue={setValue}
                                initialValues={intentLabelArray}
                            />
                        )}
                      </Col>
                    </Row>
                )}


                <Row className="mb-5">
                  {userType === "Agent" && (
                    <>
                    <Col
                      md={4}
                      className="col-md-auto my-md-auto mb-3 order-2 order-md-1  rl-superadmin-toggle rl-custom-toggle"
                    >
                      <span>Active Status</span>
                      <Grid
                        component="label"
                        container
                        alignItems="center"
                        spacing={1}
                      >
                        <Grid item>Inactive</Grid>
                        <Grid item className="rl-toggle-checkbox">
                          <FormInputSwitch
                            name="is_deleted"
                            label="Active Status"
                            control={control}
                          />
                        </Grid>
                        <Grid item>Active</Grid>
                      </Grid>
                    </Col>
                     <Col
                     md={4}
                     className="col-md-auto my-md-auto mb-3 order-2 order-md-1  rl-superadmin-toggle rl-custom-toggle"
                   >
                     <span>Invoice</span>
                     <Grid
                       component="label"
                       container
                       alignItems="center"
                       spacing={1}
                     >
                       <Grid item>No</Grid>
                       <Grid item className="rl-toggle-checkbox">
                         <FormInputSwitch
                           name="is_invoice_customer"
                           label="Active Status"
                           control={control}
                         />
                       </Grid>
                       <Grid item>Yes</Grid>
                     </Grid>
                   </Col>
                   </>
                  )}
                </Row>

                {!isEdit && (
                  <Row>
                    <Col className="admin-avatar rl-user-profile me-4 col-md-auto">
                      <h1 className="rl-page-title">{userType === 'Agent' ? 'Agent Headshot' : (userType === 'Brokerage' ? 'Brokerage Logo' : 'Title Company Logo')}</h1>
                      <div
                        className="rl-update-userimg"
                        onClick={
                          userType === "Agent"
                            ? toggleModalUploadHeadShot
                            : toggleModalUploadIcon
                        }
                      >
                        {userType === "Agent" ? (
                          <>
                            <CustomButton icon={<PencilFill />} />
                            <Avatar image={invImageURL(headshotData)} name={""} />
                          </>
                        ) : (
                          <>
                            <CustomButton icon={<PencilFill />} />
                            <Avatar image={invImageURL(iconData)} name={""} />
                          </>
                        )}
                      </div>
                    </Col>
                  </Row>
                )}
                <Row className="text-start mt-2">
                  <Col md={10}>
                    <ButtonGroup>
                      <CustomButton
                        type="submit"
                        className="btn btn-primary me-2 rl-btn-primary"
                      >
                        {isEdit ? "Update" : "Create"}
                      </CustomButton>
                      <CustomButton
                        className="btn btn-cancel ms-2 rl-btn-secondary"
                        onClick={() => navigate(`/admin/manage-users`)}
                      >
                        Back
                      </CustomButton>
                    </ButtonGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
          </Form>
          {/* agents */}
          {isEdit && userType === "Brokerage" && (
            <AgentList currentUserId={+pathIndex} />
          )}
          {/* other contacts */}
          <Row>
            {isEdit && (
              <OtherContactsList
                userType={userType}
                userId={+pathIndex}
                userEmail={selectedUser?.email}
                setFirstIndexOtherData={intentHandler}
              />
            )}
          </Row>
          <Row>
            {/* linked accounts */}
            {isEdit && userType === "Agent" && (
              <LinkedAccountsList
                linkedAccountData={linkedAccountList && linkedAccountList}
                currentUserId={+pathIndex}
                linkedSubAccountData={
                  linkedSubAccountList && linkedSubAccountList
                }
              />
            )}
          </Row>
          <Row Row className="mt-0 rl-table">
            {isEdit && (
              <Col md={6}>
                <>
                  {/* discount codes */}
                  <Title className="rl-table-title">Discount Codes</Title>
                  <DiscountCodeList
                    discountData={selectedUser && selectedUser.discount}
                    type={userType}
                    id={+pathIndex}
                  />

                  <Row>
                    <Col>
                      <CustomButton
                        type="button"
                        className="mt-2 rl-btn-primary"
                        onClick={handleAddDiscountCodeButton}
                      >
                        Add Discount Code
                      </CustomButton>
                    </Col>
                  </Row>
                </>
              </Col>
            )}
            {/* disc and pack */}
            {isEdit && (userType === "Brokerage" || userType === "Agent") && (
              <>
                {" "}
                <Col md={6}>
                  {/* Add a widget */}
                  <Title className="rl-table-title mb-3">Custom Packages</Title>
                  {selectedUser &&
                    selectedUser.packages &&
                    selectedUser.packages.length > 0 ? (
                    <>
                      <ListGroup
                        as="ol"
                        className="order-total rl-packages rl-custom-package-table rl-admin-table"
                      >
                        {selectedUser.packages &&
                          selectedUser.packages.map(
                            (item: any, index: number) => {
                              return (
                                <ListGroup>
                                  <ListGroup.Item
                                    key={index}
                                    as="li"
                                    className="d-flex justify-content-between align-items-start "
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
                              );
                            }
                          )}
                      </ListGroup>
                    </>
                  ) : (
                    <div className="rl-nodata-content">
                      <p>no custom packages data available</p>
                    </div>
                  )}
                  <Row>
                    {adminRole !== "admin" && (
                      <Col>
                        <CustomButton
                          type="button"
                          className="mt-2 rl-btn-primary"
                          onClick={() =>{
                            navigate(
                              `/admin/manage-packages/manage-package/custom-package?custom=true&userId=${selectedUser.id}&userType=${userType}`
                            );
                            window.location.reload();
                          }
                          }
                        >
                          Add Custom Package
                        </CustomButton>
                      </Col>
                    )}
                  </Row>
                </Col>
              </>
            )}
          </Row>

          {/* upload logo */}
          <CustomModal
            showConfirmCallToAction={true}
            show={showUploadLogoModal}
            className="rl-nameupdate-modal rl-custom-modal"
            close={toggleModalUploadLogo}
            footer={false}
            header={true}
            size="md"
            headerTitle="Upload Image"
          >
            <Modal.Body className="reset-password reset-pwd-modal">
              <Form className="form" autoComplete="off">
                <Form.Group className="mb-3">
                  <ImageUpload
                    getImageURL={logoUpload}
                    type="logo"
                    modalClosed={toggleModalUploadLogo}
                  />
                </Form.Group>
              </Form>
            </Modal.Body>
          </CustomModal>
          {/* upload headShot */}
          <CustomModal
            showConfirmCallToAction={true}
            show={showUploadHeadShotModal}
            close={toggleModalUploadHeadShot}
            footer={false}
            header={true}
            className="rl-nameupdate-modal rl-custom-modal"
            size="md"
            headerTitle="Upload Image"
          >
            <Modal.Body className="reset-password reset-pwd-modal">
              <Form className="form" autoComplete="off">
                <Form.Group className="mb-3">
                  <ImageUpload
                    getImageURL={headshotUpload}
                    type="headshot"
                    modalClosed={toggleModalUploadHeadShot}
                  />
                </Form.Group>
              </Form>
            </Modal.Body>
          </CustomModal>
          {/* upload logo */}
          <CustomModal
            showConfirmCallToAction={true}
            show={showUploadIconModal}
            close={toggleModalUploadIcon}
            footer={false}
            header={true}
            className="rl-nameupdate-modal rl-custom-modal"
            size="md"
            headerTitle="Upload Image"
          >
            <Modal.Body className="reset-password reset-pwd-modal">
              <Form className="form" autoComplete="off">
                <Form.Group className="mb-3">
                  <ImageUpload
                    getImageURL={iconUpload}
                    type={
                      userType === "Brokerage"
                        ? "brokerage_logo"
                        : "title_company_logo"
                    }
                    modalClosed={toggleModalUploadIcon}
                  />
                </Form.Group>
              </Form>
            </Modal.Body>
          </CustomModal>
          {/* other is chosen for brokerage */}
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
                  <Col className="form-group text-start">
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
                      showEndAdornment={false}
                      placeholder="Assign Market"
                      name="market_id"
                      control={brokerageControl}
                      label="Select Market"
                      options={marketOptions}
                      setValue={setValueBrokerage}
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
                      onClick={toggleModalOtherBrokerage}
                    >
                      Cancel
                    </CustomButton>
                  </Col>
                </Row>
              </Form>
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
        </>
      ) : (
        <Spinner />
      )}
    </div>
  );
};

export default UserProfile;
