import React, { Dispatch, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { useSelector, useDispatch } from "react-redux";
import { UserProfileModel } from "../../model/UserProfile";
import { Row, Col, ButtonGroup, Form, Modal, ListGroup, Card, Badge } from "react-bootstrap";
import { FormInputText } from "../../components/FormComponents/FormInputText";
import { FormInputNumber } from "../../components/FormComponents/FormInputNumber";
import { FormInputDropdown } from "../../components/FormComponents/FormInputDropdown";
import { FormInputAsyncSelect } from "../../components/FormComponents/FormInputAsyncSelect";
import CustomButton from "../../components/Button/CustomButton";
import { CustomModal } from "../../components/Modal/CustomModal";
import { HeroBlock, HeroLine, HeroButton } from "../../components/HeroBlock/HeroBlock";
import Title from "../../components/Title/Title";
import { yupResolver } from "@hookform/resolvers/yup";
import { toast } from "react-toastify";
import { AffiliateModel } from "../../../admin/models/AffiliateModel";
import {
  addUnderscore, invImageURL,
  makeUpperCaseAfterCommas,
  numsOnly,
  removeUnderscore,
  phoneNumberRawFormat,
  makeValidName
} from "../../../utils/TextFormat";
import { formatPhoneNumber } from "../../../utils/Validations";
import { AffiliateType } from '../../../enums/affiliate-type.enum';
import { AffiliateStatus } from '../../../enums/affiliate-status.enum';
import { AffiliateTier } from '../../../enums/affiliate-tier.enum';
import { AffiliateConfig } from "../../../constants/affiliate.constant";
import Affiliate from "../../../admin/pages/ManageAffiliates/AffiliateForm";
import {
  getAffiliateById,
  resetAffiliateState,
  updateAffiliate,
  createAffiliate,
  sendAffiliateCredits,
  adjustAffiliateCredits
} from "../../../redux/affiliate/affiliate.actions";
import {
  selectAffiliateById,
  getAffiliateConfig 
} from "../../../redux/affiliate/affiliate.selectors";
import { Copy, PencilFill, ArrowLeftRight } from "react-bootstrap-icons";
import { toTitleCase } from "../../../utils/TitleCase";
import { AdjustCreditForm, AdjustCreditSchema } from "./AdjustCreditSchema";

interface AdjustCreditModalProps {
  affiliate: AffiliateModel;
  showAdjustCreditModal: boolean;
  setShowAdjustCreditModal: (show: boolean) => void;
}

const AdjustCreditModal: React.FunctionComponent<AdjustCreditModalProps> = ({
    affiliate,
    showAdjustCreditModal,
    setShowAdjustCreditModal
}) => {
  const dispatch: Dispatch<any> = useDispatch();

  const affiliateConfig: AffiliateConfig = useSelector(getAffiliateConfig);

  const methods = useForm<AdjustCreditForm>({
    resolver: yupResolver(AdjustCreditSchema()),
  });
  const { handleSubmit, control, reset, setValue, getValues, watch } = methods;

  const newCreditBalance = useWatch({
    control,
    name: "newCreditBalance",
  });

  const creditAdjustment = useWatch({
    control,
    name: "creditAdjustment",
  });

  React.useEffect(() => {
    setValue("creditAdjustment", 0);
    setValue("newCreditBalance", affiliate ? affiliate.credit_balance : 0);
  }, [affiliate]);

  React.useEffect(() => {
    if(newCreditBalance !== undefined && newCreditBalance !== null && !Number.isNaN(newCreditBalance)) {
      let currentBalance = affiliate ? affiliate.credit_balance : 0;
      let creditAdjustment = Number(newCreditBalance) - currentBalance;
      setValue("creditAdjustment", creditAdjustment);
    }
  }, [newCreditBalance]);

  React.useEffect(() => {
    if(creditAdjustment !== undefined && creditAdjustment !== null && !Number.isNaN(creditAdjustment)) {
      let currentBalance = affiliate ? affiliate.credit_balance : 0;
      let newBalance = currentBalance + Number(creditAdjustment);
      setValue("newCreditBalance", newBalance);
    }
  }, [creditAdjustment]);

  const onSubmit = async (data: AdjustCreditForm) => {
    if(affiliate) {
      if(confirm(`Are you sure you want to adjust credits for ${affiliate.name} by ${data.creditAdjustment}?`)) {
        await dispatch(adjustAffiliateCredits(affiliate.id, data.creditAdjustment, data.description));
        setShowAdjustCreditModal(false);
      }
    }
  }

  return (
    <CustomModal
        showConfirmCallToAction={true}
        show={showAdjustCreditModal}
        close={() => setShowAdjustCreditModal(false)}
        header={true}
        headerTitle="Adjust Credits"
        size="md"
        className="rl-custom-modal"
        control={control}
        >
        <Modal.Body className="rl_modal rl-template-modal">
        <Form className="form" autoComplete="off"
            onSubmit={handleSubmit(onSubmit)}
        >
            <Row>
            <Col className="col-12 mb-3">
                <div className="h4 text-start">
                    Current affiliate credit balance: {affiliate ? affiliate.credit_balance : 0}.
                </div>
            </Col>
            </Row>
            <Row>
              <Col className="col-6 form-group">
                  <FormInputText
                    label="Credit Adjustment"
                    name="creditAdjustment"
                    initialValue={0}
                    control={control}
                    setValue={setValue}
                  />
              </Col>
            </Row>
            <Row>
              <Col className="col-6 form-group">
                  <FormInputText
                    label="New Credit Balance"
                    name="newCreditBalance"
                    initialValue={0}
                    control={control}
                    setValue={setValue}
                  />
              </Col>
            </Row>
            <Row>
              <Col className="col-6 form-group">
                  <FormInputText
                    label="Description"
                    name="description"
                    placeholder="Why is this adjustment being made?"
                    control={control}
                    initialValue=""
                    setValue={setValue}
                  />
              </Col>
            </Row>
            <ButtonGroup className="my-3">
            <CustomButton
                className="btn btn-secondary rl-btn-secondary"
                onClick={ () => setShowAdjustCreditModal(false) }
            >
                Cancel
            </CustomButton>
            <CustomButton
                className="btn btn-primary rl-btn-primary mx-2"
                type="submit"
            >
                Adjust Credits
            </CustomButton>
            </ButtonGroup>
        </Form>
        </Modal.Body>
    </CustomModal>
  );
};

export default AdjustCreditModal;
