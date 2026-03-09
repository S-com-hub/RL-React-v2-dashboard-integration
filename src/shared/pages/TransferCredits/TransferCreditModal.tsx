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
  sendAffiliateCredits
} from "../../../redux/affiliate/affiliate.actions";
import {
  selectAffiliateById,
  getAffiliateConfig 
} from "../../../redux/affiliate/affiliate.selectors";
import { Copy, PencilFill, ArrowLeftRight } from "react-bootstrap-icons";
import { toTitleCase } from "../../../utils/TitleCase";
import { TransferCreditForm, TransferCreditSchema } from "./TransferCreditSchema";

interface TransferModalProps {
  affiliate: AffiliateModel;
  showTransferModal: boolean;
  setShowTransferModal: (show: boolean) => void;
}

const TransferCreditModal: React.FunctionComponent<TransferModalProps> = ({
    affiliate,
    showTransferModal,
    setShowTransferModal
}) => {
  const dispatch: Dispatch<any> = useDispatch();
  const [receivingCustomer, setReceivingCustomer] = React.useState<UserProfileModel | null>(null);

  const affiliateConfig: AffiliateConfig = useSelector(getAffiliateConfig);

  const methods = useForm<TransferCreditForm>({
    resolver: yupResolver(TransferCreditSchema(affiliate ? affiliate.credit_balance : 0)),
  });
  const { handleSubmit, control, reset, setValue, getValues, watch } = methods;

  const handleReceivingCustomerChange = async (e: any) => {
    if(e && e.data) {
      setReceivingCustomer(e.data);
    }
  }

  const onSubmit = async (data: TransferCreditForm) => {
    if(affiliate && receivingCustomer) {
      if(confirm(`Are you sure you want to transfer ${data.transferredCredits} credits to ${receivingCustomer.name}?`)) {
        await dispatch(sendAffiliateCredits(affiliate.id, Number(receivingCustomer.id), data.transferredCredits));
        setShowTransferModal(false);
        setReceivingCustomer(null);
      }
    }
  }

  return (
    <CustomModal
        showConfirmCallToAction={true}
        show={showTransferModal}
        close={() => setShowTransferModal(false)}
        header={true}
        headerTitle="Send Credits"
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
                    You have {affiliate ? affiliate.credit_balance : 0} credits available for transfer. Each credit is worth ${affiliateConfig.creditValue.toFixed(0)}.
                </div>
            </Col>
            </Row>
            <Row>
            <Col className="col-6 form-group">
                <FormInputText
                  label="Transfer Amount"
                  name="transferredCredits"
                  control={control}
                  initialValue={0}
                  setValue={setValue}
                />
            </Col>
            </Row>
            <Row>
            <Col className="col-12 form-group rl-dropdown-content rl-dropdown-option rl-dropdown-custom select-agent rl-dropdown-select rl-brokerage-input">
                <FormInputAsyncSelect
                label="Receiving Agent"
                name="receivingAgent"
                control={control}
                type="agent"
                setValue={setValue}
                customOnChange={(e) => handleReceivingCustomerChange(e)}
                />
            </Col>

            </Row>
            <ButtonGroup className="my-3">
            <CustomButton
                className="btn btn-secondary rl-btn-secondary"
                onClick={ () => setShowTransferModal(false) }
            >
                Cancel
            </CustomButton>
            <CustomButton
                className="btn btn-primary rl-btn-primary mx-2"
                type="submit"
            >
                Send Credits
            </CustomButton>
            </ButtonGroup>
        </Form>
        </Modal.Body>
    </CustomModal>
  );
};

export default TransferCreditModal;
