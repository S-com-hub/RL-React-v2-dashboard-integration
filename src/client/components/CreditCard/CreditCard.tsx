import React from "react";
import { useFormContext } from "react-hook-form";

import { Col, Form, Modal, Row } from "react-bootstrap";
import { FormInputText } from "../../../shared/components/FormComponents/FormInputText";
import { FormInputCheckbox } from "../../../shared/components/FormComponents/FormInputCheckbox";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import CustomButton from "../../../shared/components/Button/CustomButton";
// svg
import visaImg from "../../../assets/img/cardimg/visa.svg";
import cvvImg from "../../../assets/img/cardimg/cvv.svg";
import amexImg from "../../../assets/img/cardimg/amex.svg";
import discoverImg from "../../../assets/img/cardimg/discover.svg";
import masterImg from "../../../assets/img/cardimg/master.svg";
// utils
import { getFutureYears } from "../../../utils/LoadOptions";
import { months } from "../../../constants/Consts";
import { FormInputDropdown } from "../../../shared/components/FormComponents/FormInputDropdown";
import { FormLabel } from "@mui/material";

interface CreditCardProps {
  visible?: boolean;
  formType?: string;
  card_id?: number;
  from?: string;
}

const CreditCard: React.FunctionComponent<CreditCardProps> = ({
  visible,
  formType,
  from,
}) => {
  const [futureYear, setFutureYear] = React.useState([]);
  // edit modal
  const [showCardEditModal, setShowCardEditModal] = React.useState(false);
  const toggleModalCardEdit = React.useCallback(() => {
    setShowCardEditModal((v) => !v);
  }, []);

  const methods = useFormContext();
  const { control, handleSubmit, setValue } = methods;

  // edit modal
  React.useEffect(() => {
    setValue("card_details.remember_payment",1);
    const creditCardEditHandler = (event) => {
      const rowIdx = event.detail;
      setShowCardEditModal(true);
    };
    window.addEventListener("editClicked", creditCardEditHandler);
    return () => {
      window.removeEventListener("editClicked", creditCardEditHandler);
    };
  }, []);
  let years;

  React.useEffect(() => {
    years = getFutureYears();
    setFutureYear(years)
  }, [years]);

  let billing_section = (
    <>
      <Row className="rl-cardholder-input">
        <Row>
          <Col className="form-group text-start rl-asterisk-input">
            <FormInputText
              name="billing_details.full_name"
              control={control}
              label="Cardholder Name"
              placeholder="Cardholder Name"
            />
          </Col>
        </Row>
      </Row>

      <Row>
        <Row className="rl-creditcard-label">
          <label>Credit Card Billing Address</label>
          <Col className="form-group text-start rl-asterisk-input">
            <FormInputText
              name="billing_details.address"
              control={control}
              label=""
              placeholder="Street Address"
            />
          </Col>
        </Row>
        <Row className="rl-address-details-input">
          <Col className="form-group text-start rl-asterisk-input">
            <FormInputText
              name="billing_details.city"
              control={control}
              label=""
              placeholder="City"
            />
          </Col>
        </Row>
        <Row className="rl-address-details-input">
          <Col className="form-group text-start rl-asterisk-input">
            <FormInputText
              name="billing_details.state"
              control={control}
              label=""
              placeholder="State"
            />
          </Col>
        </Row>
        <Row className="rl-address-details-input">
          <Col className="form-group text-start rl-asterisk-input">
            <FormInputText
              name="billing_details.zip_code"
              control={control}
              label=""
              placeholder="Zip Code"
            />
          </Col>
        </Row>
        {formType === "edit" && (
          <Row className="rl-remember-button mb-2">
            <FormInputCheckbox
              name="card_details.make_primary"
              control={control}
              label="Make Primary"
            />
          </Row>
        )}
      </Row>
    </>
  );

  let card_info_section = (
    <>
      <Row className="mt-2 mb-1">
        <Col>
          <div className="card-section-img">
            <div className="card-section-img-item">
              <img src={amexImg} />
            </div>
            <div className="card-section-img-item">
              <img src={discoverImg} />
            </div>
            <div className="card-section-img-item">
              <img src={masterImg} />
            </div>
            <div className="card-section-img-item">
              <img src={visaImg} />

            </div>
          </div>
        </Col>
      </Row>
      <Row className="mt-3">
        <Col className="form-group text-start">
          <FormInputText
            name="card_details.card_number"
            control={control}
            label="Card Number"
            placeholder="Card Number"
          />
        </Col>
      </Row>

      <Row className="rl-card-date">
        <Col className="form-group text-start col-6 rl-dropdown-content rl-dropdown-multilist rl-select-noinput">
          <FormInputDropdown
            placeholder="MM"
            name="card_details.month"
            control={control}
            label="Exp. Month"
            options={months}
            setValue={setValue}
            showEndAdornment={false}
          />
        </Col>
        <Col className="form-group text-start col-6 rl-dropdown-content rl-dropdown-multilist rl-select-noinput">
          <FormInputDropdown
            placeholder="YY"
            name="card_details.year"
            control={control}
            label="Exp. Year"
            options={ futureYear}
            setValue={setValue}
            showEndAdornment={false}
          />
        </Col>
        {/*<Col className="form-group text-start col-6 mb-0">
          <FormInputText
            type="text"
            name="card_details.cvv"
            control={control}
            label="Security Code"
            placeholder="135"
          />
        </Col>*/}
        {/*<Col className="rl-cvv-content">
          <div className="card-section-img-item rl-cvv-img">
            <img src={cvvImg} />
          </div>
        </Col>*/}
      </Row>

      <Row className="rl-remember-button mb-2 rl-credit-card-radio pt-3">
        <Col className="text-start">
          <FormInputCheckbox
            name="card_details.make_primary"
            control={control}
            label="Make Primary"
          />
        </Col>
      </Row>
      {/* {from === "order-summary" && (
        <Row className="rl-remember-button mb-2 rl-credit-card-radio">
          <Col className="text-start">
            <FormInputCheckbox
              name="card_details.remember_payment"
              control={control}
              label="Keep My Card On File"
            />
          </Col>
        </Row>
      )} */}
    </>
  );

  const renderForm = (formType) => {
    switch (formType) {
      case "edit":
        return billing_section;

      case "create":
        return (
          <Row>
            <Col>{card_info_section}</Col>
            <Col>{billing_section}</Col>
          </Row>
        );

      default:
        return null;
    }
  };

  let credit_card_form = renderForm(formType);

  const onSubmitCreditCard = handleSubmit(async (data) => {

    try {
      setShowCardEditModal(false);
    } catch (error) { }
  });

  const formInReturnHandler = () => {
    if (from === "order-summary" && formType === "edit") {
      return false;
    }
    if (from === "order-summary" && formType === "create") {
      return true;
    }
    return !(from === "update-profile" && formType === "edit");
  };
  return (
    <>
      {visible && formInReturnHandler() && credit_card_form}
      <CustomModal
        showConfirmCallToAction={true}
        show={showCardEditModal}
        close={toggleModalCardEdit}
        footer={false}
        header={true}
        className="rl-custom-modal rl-confirm-modal rl-credit-edit-form"
        headerTitle="Confirm Edit"
        size="md"
      >
        <Modal.Body className="reset-password rl-modal rl-template-modal">
          <Form onSubmit={onSubmitCreditCard}>
            {credit_card_form}
            <CustomButton className="btn btn-primary rl-btn-primary" type="submit">
              Edit
            </CustomButton>
            <CustomButton
              className="btn btn-secondary rl-btn-secondary"
              onClick={() => setShowCardEditModal(false)}
            >
              Cancel
            </CustomButton>
          </Form>
        </Modal.Body>
      </CustomModal>

    </>
  );
};

export default CreditCard;
