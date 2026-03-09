import React, { Dispatch, useEffect } from "react";
import { useNavigate } from "react-router-dom";
// hooks forms
import { FormRegister, SignupSchema } from "./RegistrationSchema";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  BrokerageInfoSchema,
  FormBrokerageInfo,
} from "../../../client/pages/UpdateProfile/BrokerageInfoSchema";
// redux
import { RootState } from "../../../redux/store";
import { useDispatch, useSelector } from "react-redux";
import { getMarketList } from "../../../redux/market/market.actions";
import { register } from "../../../redux/auth/auth.actions";
// services
import BrokerageService from "../../../api/brokerage.service";
// modals
import { UserProfileModel } from "../../model/UserProfile";
import { BrokerageModel } from "../../model/Brokerage";
import { MarketModel } from "../../model/Market";
// const
import { acceptTerms, refByOptions } from "../../../constants/Consts";
// utils
import { transformNameAndIdToOption } from "../../../utils/DropdownOptions";
import { formatPhoneNumber } from "../../../utils/Validations";
import { toTitleCase } from "../../../utils/TitleCase";
// ui
import CustomButton from "../../components/Button/CustomButton";
import { FormInputText } from "../../components/FormComponents/FormInputText";
import { FormInputCheckbox } from "../../../shared/components/FormComponents/FormInputCheckbox";
import { FormInputDropdown } from "../../../shared/components/FormComponents/FormInputDropdown";
import { FormInputAsyncSelect } from "../../components/FormComponents/FormInputAsyncSelect";
import { Col, Form, Modal, Row } from "react-bootstrap";
import { CustomModal } from "../../components/Modal/CustomModal";
import ImageUpload from "../../components/ImageUpload/ImageUpload";
import { Avatar } from "@mui/material";
import { toast } from "react-toastify";
// icons
import { ChevronBarDown, Eye, EyeSlash } from "react-bootstrap-icons";
import { Variables_E } from "../../enums/rl-variables";
import { String } from "lodash";
import ToastSpinner from "../../components/ToastSpinner/ToastSpinner";
import { invImageURL } from "../../../utils/TextFormat";

interface RegistrationFormProps { 
  affiliateId?: number;
  affiliateName?: string;
}

const RegistrationForm: React.FunctionComponent<RegistrationFormProps> = (
  {
    affiliateId,
    affiliateName,
  }
) => {

  const enableUploadLogo = false; // Disabled since it doesn't work.  Assumes customer record already exists.
  const enableUploadHeadShot = false; // Disabled since it doesn't work.  Assumes customer record already exists.
  const dispatch: Dispatch<any> = useDispatch();

  const marketList: MarketModel[] = useSelector(
    (state: RootState) => state.market.marketList
  );

  // navigate
  const navigate = useNavigate();

  // hook-forms
  const methods = useForm<FormRegister>({
    resolver: yupResolver(SignupSchema(affiliateId > 0)),
  });

  const { handleSubmit, control, setValue, watch ,getValues} = methods;

  // (other) brokerage
  const { fields, append, remove, insert } = useFieldArray({
    control,
    name: "test",
  });

  const methodsBrokerage = useForm<FormBrokerageInfo>({
    resolver: yupResolver(BrokerageInfoSchema),
  });

  const {
    handleSubmit: brokerageHandleSubmit,
    control: brokerageControl,
    setValue: setValueBrokerage,
  } = methodsBrokerage;

  // watch-fields
  const watchFieldArray = watch("test");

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
  // useStates

  const [password, setPassword] = React.useState("password");
  const [passwordConfirm, setPasswordConfirm] = React.useState("password");

  const [logoData, setLogoData] = React.useState<string>(
    Variables_E.UPLOAD_LOGO_IMAGE
  );
  const [headshotData, setHeadshotData] = React.useState<string>(
    Variables_E.UPLOAD_HEAD_SHOT_IMAGE
  );

  const [market, setMarket] = React.useState();

  const [selectedIndex, setSelectedIndex] = React.useState();
  const [marketOptions, setMarketOptions] = React.useState<any>([]);
  const [showReferalSource, setShowReferalSource] = React.useState<boolean>(false);
  //brokerage other option toggle modal
  const [showModalOtherBrokerage, setShowModalOtherBrokerage] =
    React.useState(false);
  const toggleModalOtherBrokerage = () => {
    setShowModalOtherBrokerage((v) => !v);
  };
  // upload logo
  const [showUploadHeadShotModal, setShowUploadHeadShotModal] =
    React.useState(false);
  const toggleModalUploadHeadShot = React.useCallback(() => {
    setShowUploadHeadShotModal((v) => !v);
  }, []);

  // upload logo
  const [showUploadLogoModal, setShowUploadLogoModal] = React.useState(false);
  const toggleModalUploadLogo = React.useCallback(() => {
    setShowUploadLogoModal((v) => !v);
  }, []);

  const updateArrayValue = () => {
    const updatedArray = [
      {
        market: null,
        brokerage: null,
      },
    ];
    setValue("test", updatedArray);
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

  const togglePassword = () => {
    setPassword(password === "password" ? "text" : "password");
  };

  const toggleConfirmPassword = () => {
    setPasswordConfirm(passwordConfirm === "password" ? "text" : "password");
  };

  React.useEffect(() => {
    dispatch(getMarketList());
  }, [dispatch]);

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
      }
    );
  };

  const onSubmitBrokerage = (data: BrokerageModel) => {
    toast.dismiss();
    addBroker(data);
  };
  const referral_from = useWatch({ control, name: 'referral_from' });
  useEffect(()=>{
    !getValues('referral_from') && setShowReferalSource(false)

  },[referral_from])

  const onSubmit = async (data: FormRegister) => {
    toast.dismiss();
    let brokerageArray = [];
    let marketArray = [];
    const filtered = data.test.filter((item) => item.market !== null);
    filtered &&
      filtered.map((state) => {
        brokerageArray.push(+state.brokerage.value);
        marketArray.push(+state.market);
      });
    let RegData: UserProfileModel = {
      first_name: data.first_name,
      photo_filename:
        headshotData === Variables_E.UPLOAD_HEAD_SHOT_IMAGE
          ? null
          : headshotData,
      logo_filename:
        logoData == Variables_E.UPLOAD_LOGO_IMAGE ? null : logoData,
      email: data.username,
      last_name: data.last_name,
      username: data.username,
      phone: data.phone,
      referral_from: affiliateId > 0 ? 'affiliate' : data.referral_from,
      referral_source_name: (data.referral_from ==='titleRep'||data.referral_from ==='otherAgent')? data.referral_source_name: affiliateId > 0 ? affiliateName : '',
      referral_source_id: affiliateId,
      password_hash: data.password_hash,
      brokerage: brokerageArray,
      markets: marketArray,
      email_type: "primary",
      email_intent: "",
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
        regMessage = await dispatch(register(RegData));
        toast.dismiss(loadingToastId);

        if (regMessage === "success") {
          toast.success(
            <ToastSpinner message="Registration successful" type="success" />
          );
          navigate(`/`);
        } else {
          toast.error(
            <ToastSpinner
              message="Registration failed. Please try again."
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

  const handleCancel = () => {
    toggleModalOtherBrokerage();
  };
 
  return (
    <>
      <Form
        onSubmit={handleSubmit(onSubmit)}
        className="form"
        autoComplete="off"
      >
        <Row>
          <Col md={4} xs={12} className="form-group">
            <FormInputText
              name="first_name"
              control={control}
              label="First Name"
            />
          </Col>
          <Col md={4} xs={12} className="form-group">
            <FormInputText
              name="last_name"
              control={control}
              label="Last Name"
            />
          </Col>
          <Col md={4} xs={12} className="form-group">
            <FormInputText name="username" control={control} label="Email or Username" />
          </Col>
        </Row>
        <Row className="rl-logo-row mb-5">
          <Col xs={12} md={4} className="form-group">
            <FormInputText
              name="password_hash"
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
          <Col xs={12} md={4}>
            <Row>
              { enableUploadLogo && <Col md={6} xs={6}>
                <Avatar alt="Remy Sharp" src={invImageURL(logoData)} variant="square" />
                <CustomButton
                  className="mx-2 reg-upload-btn rl-btn-primary"
                  icon={<ChevronBarDown className="mx-0" />}
                  onClick={toggleModalUploadLogo}
                >
                  <span> Upload Logo</span>
                </CustomButton>
              </Col>}
              { enableUploadHeadShot && <Col md={6} xs={6}>
                <Avatar alt="Remy Sharp" src={invImageURL(headshotData)} variant="square" />
                <CustomButton
                  className="reg-upload-btn rl-btn-primary"
                  icon={<ChevronBarDown className="mx-0" />}
                  onClick={toggleModalUploadHeadShot}
                >
                  <span>Upload Headshot</span>
                </CustomButton>
              </Col>}
            </Row>
          </Col>
        </Row>

        {controlledFields.map((field, index) => {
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
                  customOnChange={(e) => handleMarketChange(e, index)}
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
                    handleBrokerChange(e, watchFieldArray[index].market, index)
                  }
                  control={control}
                  filter={{
                    marketId: watchFieldArray[index].market,
                  }}
                  type="withBrokerageOther"
                  label="Brokerage - Choose other if not listed"
                  showEndAdornment={false}
                  // disabled={true}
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
          );
        })}

        <Row>
          <Col xs={12} md={3} className="form-group">
            <FormInputText name="phone" control={control} label="Mobile" />
          </Col>
          { !affiliateId && <Col
            xs={12}
            md={4}
            className="form-group rl-select-noinput"
          >
            <FormInputDropdown
              name="referral_from"
              label="Referred By"
              control={control}
              options={refByOptions}
              setValue={setValue}
              customOnChange={(e: any) => { e.target.value === 'otherAgent' || e.target.value === 'titleRep' ? setShowReferalSource(true) : setShowReferalSource(false) }}
            />
          </Col>}

          {showReferalSource && <Col xs={12} md={4} className="form-group">
            <FormInputText
              name="referral_source_name"
              control={control}
              label="Referral Source Name"
            />
          </Col>}
        </Row>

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
        <CustomButton
          type="submit"
          className="btn btn-primary mb-3 rl-btn-primary"
        >
          Register
        </CustomButton>
      </Form>

      {/* upload Logo */}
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
          {/* <Upload className="modal-icon" /> */}
          {/* <Title className="modal-title">Upload Image</Title> */}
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
      {/* upload HeadShot */}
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
          {/* <Upload className="modal-icon" />
          <Title className="modal-title">Upload Image</Title> */}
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
                  // from="MultiB"
                  placeholder="Assign Market"
                  name="market_id"
                  control={brokerageControl}
                  label="Select Market"
                  options={marketOptions}
                  setValue={setValueBrokerage}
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
export default RegistrationForm;
