import React, { Dispatch } from "react";
import { useNavigate } from "react-router-dom";
// hook- forms
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { FormPickUp, PickUpSchema } from "./PickUpSchema";
// redux
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import {
  addPickup,
  togglePickupAddressStatus,
} from "../../../redux/PickupAddress/pickup.actions";

// consts
// models
import { InventoryPickupModel } from "../../model/InventoryPickup";

// ui
import { LocationInfoObject } from "../../../shared/model/Location";
import CustomButton from "../../../shared/components/Button/CustomButton";
import PlacesSearch from "../../../shared/components/Address/PlacesSearch";
import Title from "../../../shared/components/Title/Title";
import { Col, Form, Row } from "react-bootstrap";
import { FormInputText } from "../../../shared/components/FormComponents/FormInputText";
import { FormInputTextArea } from "../../../shared/components/FormComponents/FormInputTextArea";

// icons
import { ArrowLeft, Dash, Plus, X } from "react-bootstrap-icons";
import { FormInputDateAnt } from "../../../shared/components/FormComponents/FormInputDateAnt";
import { databaseFormat, dayJStoShortDateAnt, removeTimeInDate } from "../../../utils/DateFormat";
import ToastSpinner from "../../../shared/components/ToastSpinner/ToastSpinner";
import { toast } from "react-toastify";
import { Alert } from "@mui/material";
import FormInputDateMui from "../../../shared/components/FormComponents/FormInputDateMui";
import { FormInputRadio } from "../../../shared/components/FormComponents/FormInputRadio";
import { dayTimeOptions } from "../../../constants/Consts";
import { AccessTimeUtil } from "../../../utils/AccessTimeUtil";

interface PickUpFormProps { }

const PickUpForm: React.FunctionComponent<PickUpFormProps> = () => {
  // state
  const dispatch: Dispatch<any> = useDispatch();
  const customer_id: any = useSelector(
    (state: RootState) => state.auth.customer.id
  );

  const pickupAPIStatus: boolean = useSelector(
    (state: RootState) => state.pickup.successStatus
  );

  // navigate
  let navigate = useNavigate();
  const methods = useForm<FormPickUp>({
    resolver: yupResolver(PickUpSchema),
    defaultValues: {
      rider_qty: 0,
      sign_qty: 0,
      lockbox_qty: 0,
    },
  });
  const { handleSubmit, control, setValue, getValues, unregister } = methods;
  const [submitCount, setSubmitCount] = React.useState<number>(0);
  const [add, setAdd] = React.useState<LocationInfoObject>();
  const [showAutoComplete, setShowAutocomplete] = React.useState(true);
  const [showAlert, setShowAlert] = React.useState(false);

  const handleIncrement = (type) => {
    switch (type) {
      case 'rider_qty':
        setValue("rider_qty", getValues("rider_qty") + 1);
        break;
      case 'sign_qty':
        setValue("sign_qty", getValues("sign_qty") + 1);
        break;
      case 'lockbox_qty':
        setValue("lockbox_qty", getValues("lockbox_qty") + 1);

        break;
      default:
        break;
    }
  };

  const handleDecrement = (type) => {
    switch (type) {
      case 'rider_qty':
        setValue("rider_qty", getValues("rider_qty") > 0 ? getValues("rider_qty") - 1 : 0);
        break;
      case 'sign_qty':
        setValue("sign_qty", getValues("sign_qty") > 0 ? getValues("sign_qty") - 1 : 0);
        break;
      case 'lockbox_qty':
        setValue("lockbox_qty", getValues("lockbox_qty") > 0 ? getValues("lockbox_qty") - 1 : 0);

        break;
      default:
        break;
    }
  };

  React.useEffect(() => {
    if (pickupAPIStatus) {
      navigate("/dashboard");
      dispatch(togglePickupAddressStatus());
    }
  }, [pickupAPIStatus]);

  const toggleAutocomplete = React.useCallback(() => {
    setShowAutocomplete((v) => !v);
  }, []);

  React.useEffect(() => {
    if (add) {
      toggleAutocomplete();
      setValue("property_address", add.address.formattedAddress);
      setValue("state", add.address.state);
      setValue("city", add.address.city);
      setValue("zip_code", add.address.postalCode);
      setValue("unit", add.address.unit);
      setValue("lat", add.coordinates.lat);

      setValue("lng", add.coordinates.lng);
      if (submitCount > 0) {
        handleSubmit(onSubmit)();
      }
    } else {
      setValue("property_address", null);
      setValue("state", null);
      setValue("city", null);
      setValue("zip_code", null);
      setValue("lat", null);
      setValue("lng", null);
      setValue("unit", null);
    }
  }, [add]);

  const handleClickCount = () => {
    setSubmitCount((prevValue) => prevValue + 1);
  };
 const calculateTomorrowsDate = () => {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      const yyyy = tomorrow.getFullYear();
      const mm = String(tomorrow.getMonth() + 1).padStart(2, '0'); 
      const dd = String(tomorrow.getDate()).padStart(2, '0');
    
      return `${yyyy}-${mm}-${dd}`;
    };
  const onSubmit = async (data: FormPickUp) => {
    toast.dismiss();
    const riderQty = data.rider_qty;
    const signQty = data.sign_qty;
    const lockboxQty = data.lockbox_qty;

    if (riderQty === 0 && signQty === 0 && lockboxQty === 0) {
      setShowAlert(true);
      return
    } else {
      setShowAlert(false);
    }

    let pickupData: InventoryPickupModel = {
      property_address: data.property_address,
      unit: data.unit,
      city: data.city,
      state: data.state,
      customer_id,
      zip_code: data.zip_code,
      direction_description: data.direction_description,
      lat: data.lat,
      lng: data.lng,
      date: data.date ? databaseFormat(data.date) : calculateTomorrowsDate(),
      sign_qty: data.sign_qty,
      lockbox_qty: data.lockbox_qty,
      rider_qty: data.rider_qty,
      other: data.other,
      instructions: data.instructions,
      access_time: AccessTimeUtil.concat(data.access_access_time_choice_1, data.access_access_time_choice_2),
    };
    let regMessage;
    try {
      const loadingToastId = toast(
        <ToastSpinner message="Processing..." type="loading" />,
        {
          closeButton: false,
          autoClose: false,
        }
      );
      regMessage = await dispatch(addPickup(pickupData));
      toast.dismiss(loadingToastId);

      if (regMessage === "success") {
        toast.success(
          <ToastSpinner message="Inventory Pickup request submitted." type="success" />
        );
        // navigate(`/`);
      } else {
        toast.error(
          <ToastSpinner
            message="Pickup data failed. Please try again."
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

  };
  return (
    <div className="pickup-address-content">
      <Form
        onSubmit={handleSubmit(onSubmit)}
        className="form"
        autoComplete="off"
      >
        <Title className="primarySubTitle pt-3 text-start">
          Pick Up Address
        </Title>
        <Form.Group className="mb-3">
          <Row className="rl-dropdown-content">
            {showAutoComplete ? (
              <Col xs={12} md={4} className="mb-3 form-group">
                <PlacesSearch label="Address" getFormattedAddress={setAdd} />
              </Col>
            ) : (
              <Col xs={12} md={4} className="mb-3 form-group rl-asterisk-input">
                <FormInputText
                  name="property_address"
                  control={control}
                  label="Address"
                  endAdornment={<X />}
                  endAdornmentOnclick={toggleAutocomplete}
                // onFocus={toggleAutocomplete}
                />
              </Col>
            )}

            <Col xs={12} md={2} className="mb-3 form-group no-asterisk">
              <FormInputText name="unit" control={control} label="Unit #" />
            </Col>
            <Col xs={12} md={2} className="mb-3 form-group rl-asterisk-input">
              <FormInputText name="city" control={control} label="City" />
            </Col>
            <Col xs={12} md={2} className="mb-3 form-group rl-asterisk-input">
              <FormInputText name="state" control={control} label="State" />
            </Col>
            <Col xs={12} md={2} className="mb-3 form-group rl-asterisk-input">
              <FormInputText
                name="zip_code"
                control={control}
                label="Zip Code"
              />
            </Col>
          </Row>
        </Form.Group>
        <Form.Group className="direction mb-3">
          <Row>
            <Col className="form-group no-asterisk rl-instructions">
              <FormInputTextArea
                name="instructions"
                control={control}
                label={"Special Instructions"}
                placeholder="Company name where we are picking up, list of items and quantities we are picking up"
              />
            </Col>
          </Row>
        </Form.Group>
        <Form.Group className="mb-5">
          <Row>
            <Col className="form-group rl-asterisk-input rl-calender-content rl-calender" md={3}>
              <FormInputDateMui
                name="date"
                control={control}
                label="Date"
                placeholder={" "}
                type="propDetail"
              />
            </Col>
          </Row>
        </Form.Group>
        {showAlert &&
          <Row className="mb-6">
            <Col md={8}>
              <Alert severity="warning" sx={{ fontSize: '18px' }}>please select at least one item qty to pick up.</Alert>
            </Col>

          </Row>}

        <Form.Group className="direction typebox mb-3">
          <Row>
            <Col className="form-group rl-asterisk-input rl-calender-content rl-calender" md={2}>
              Type
            </Col>
            <Col className="form-group rl-asterisk-input rl-calender-content rl-calender" md={3}  >
              Qty
            </Col>
            <Col md={12}>
              <hr style={{ backgroundColor: 'black' }} />
            </Col>
          </Row>
          <Counter
            label="Sign"
            control={control}
            name="sign_qty"
            onIncrement={() => handleIncrement('sign_qty')}
            onDecrement={() => handleDecrement('sign_qty')}
          />
          <Counter
            label="Lockbox"
            control={control}
            name="lockbox_qty"
            onIncrement={() => handleIncrement('lockbox_qty')}
            onDecrement={() => handleDecrement('lockbox_qty')}
          />
          <Counter
            label="Rider"
            control={control}
            name="rider_qty"
            onIncrement={() => handleIncrement('rider_qty')}
            onDecrement={() => handleDecrement('rider_qty')}
          />
        </Form.Group>

        <Form.Group className="direction mb-3">
          <Row>
            <Col className="form-group no-asterisk rl-instructions">
              <FormInputTextArea
                name="other"
                control={control}
                label={"Other"}
              />
            </Col>
          </Row>

        </Form.Group>
        <Row className="mb-3">
          <span className="rl-primary-contact" style={{ fontSize: '16px' }} >
            Inventory Pick Up Time &nbsp;
          </span>
        </Row>
        <Form.Group className="direction mb-3">
          <Row>
            <Col className="rl-asterisk-input rl_radioInput_btn radio-btn-space">
              <FormInputRadio
                name="access_access_time_choice_1"
                label="Choice 1"
                control={control}
                options={dayTimeOptions}
                defaultValue={"anytime"}
              />
            </Col>
          </Row>
        </Form.Group>

        <Form.Group className="direction mb-3">
          <Row>
            <Col className="rl-asterisk-input rl_radioInput_btn radio-btn-space">
              <FormInputRadio
                name="access_access_time_choice_2"
                label="Choice 2"
                control={control}
                options={dayTimeOptions}
                defaultValue={"anytime"}
              />
            </Col>
          </Row>
        </Form.Group>
        {/* <hr /> */}
        {/* <Title className="primarySubTitle text-start">Confirm Location</Title> */}
        <Form.Group className="loc-relative mb-5">
          <Row>
            <Col md={6} className="pickup-set-location shadow"></Col>
          </Row>
          {/* <Row>
            <Col>
              <Map
                coordinates={add?.coordinates}
                // infoWindowContent={
                //   pickupAddressState?.pickupAddress?.address.formattedAddress
                // }
              />
            </Col>
          </Row> */}
        </Form.Group>
        {/* <Form.Group className="mb-3">
          <Row>
            <Col className="form-group">
              <FormInputRadio
                name="pickupState.confirmLocation"
                control={control}
                options={yesNoMapOptions}
              />
            </Col>
          </Row>
        </Form.Group> */}

        <Form.Group className="direction mb-3"></Form.Group>
        <Row className="stepper-bottom mb-3 text-center">
          <div className="rl-btn-next">
            <div className="rl-text-center">
              <CustomButton
                type="submit"
                className="submit-btn btn btn-primary rl-btn-primary"
                onClick={handleClickCount}
              >
                Submit
              </CustomButton>
              <CustomButton
                onClick={() => navigate("/my-inventory")}
                className="back-btn px-0"
                icon={<ArrowLeft className="arrow-left" />}
              >
                Go Back
              </CustomButton>
            </div>
          </div>
        </Row>
      </Form>
    </div>
  );
};


const Counter = ({ label, name, onIncrement, onDecrement, control }) => (
  <Row>
    <Col className="form-group rl-asterisk-input rl-calender-content rl-calender mb-3" md={2} >
      {label}
    </Col>
    <Col className="form-group no-asterisk" md={3}>
      <div className="counter-option install-counter-option">

        <span className="rl-counter">
          <Plus
            className="mx-2"
            onClick={onIncrement}
            style={{ display: 'block' }}
          />
          <FormInputText
            name={name}
            control={control}
            type="number"
          />

          <Dash
            onClick={onDecrement}
            className="mx-2"
            style={{ display: 'block' }}
          />
        </span>
      </div>
    </Col>
  </Row>
);

export default PickUpForm;
