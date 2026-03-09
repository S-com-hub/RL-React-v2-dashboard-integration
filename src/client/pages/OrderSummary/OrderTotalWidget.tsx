
import React, { Dispatch } from "react";
import { Col, Modal, Row, Form, ButtonGroup } from "react-bootstrap";

import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { FormInputNumber } from "../../../shared/components/FormComponents/FormInputNumber";
import { useDispatch, useSelector } from "react-redux";
import { useForm, useController } from "react-hook-form";
import { RootState } from "../../../redux/store";
import { OrderSnapshotModel } from "../../model/OrderSnapshot";
import { PlanRequestModel } from "../../model/PlanRequest";
import { PackageModel } from "../../../shared/model/Package";
import { useNavigate } from "react-router-dom";
import Title from "../../../shared/components/Title/Title"
import { AffiliateConfig } from "../../../constants/affiliate.constant";
import ApplyCreditModel from "./ApplyCreditModel";
import { ApplyCreditForm, ApplyCreditSchema } from "./ApplyCreditSchema";

import {
  addAffiliateCredit,
  getOrderSummarySnapshot
} from "../../../redux/order/order.actions";
import {
  selectAffiliateById,
  getAffiliateConfig
} from "../../../redux/affiliate/affiliate.selectors";
import { yupResolver } from "@hookform/resolvers/yup";
import { CartItemModel } from "../../model/CartItem";

interface OrderTotalWidgetProps {}

const OrderTotalWidget: React.FunctionComponent<OrderTotalWidgetProps> = () => {
  const selectedPlan: PackageModel = useSelector(
    (state: RootState) => state.plan.selectedPlan
  );

  const orderSnap: OrderSnapshotModel = useSelector(
    (state: RootState) => state.order.orderSummary
  );

  const planReqData: PlanRequestModel = useSelector(
    (state: RootState) => state.order.planRequestData
  );
  const postCode = ["new_standard_post", "new_h-frame/luxury", "new_over_the_wall"];

  const unselectPackage: CartItemModel[] = useSelector((state: RootState) => state.order.unselectedPackagePost);
  const cart: CartItemModel[] = useSelector((state: RootState) => state.order.cart);

  const calculateAdjustedTotal = (total: number, unselectItem: CartItemModel) => {
    const isInCart = cart.some((cartItem) => cartItem.code === unselectItem.code);
    const hasPostCodeInCart = cart.some((cartItem) => postCode.includes(cartItem.code));

    if (!isInCart && hasPostCodeInCart) {
      return total - unselectItem.price;
    }
    return total;
  };

  const adjustedGrossTotal = unselectPackage.reduce(calculateAdjustedTotal, orderSnap?.grossTotal || 0);
  const adjustedYourTotal = unselectPackage.reduce(calculateAdjustedTotal, orderSnap?.netTotal || 0);

  const affiliateConfig: AffiliateConfig = useSelector(getAffiliateConfig);

  let navigate = useNavigate();
  const dispatch: Dispatch<any> = useDispatch();
  const [showUseCreditsModal, setShowUseCreditsModal] = React.useState<boolean>(false);
  const methods = useForm<ApplyCreditForm>({
    resolver: yupResolver(ApplyCreditSchema),
  });
  const { handleSubmit, control, reset, setValue, getValues, watch } = methods;
  const onSubmit = async (data: ApplyCreditForm) => {
    dispatch(addAffiliateCredit(data.usedCredits));
    dispatch(getOrderSummarySnapshot());
    setShowUseCreditsModal(false);
  }

  return (
    <>
      <Row className="rl-order-sum-list">
        <Col className="col-7 col-md-4 col-lg-4">
          <Title className="bgGrayTitle rl-total-text">Total</Title>
        </Col>

        <Col className="col-5 col-md-3 col-lg-3 rl-order-value">
          <span className="bgGrayTitle rl-color-block rl-total-text">
            $ {adjustedGrossTotal}
          </span>
        </Col>
      </Row>
      {orderSnap.distanceCharge && orderSnap.distanceCharge > 0 ? (
        <Row>
          <Col className="col-7 col-md-4 col-lg-4">
            <Title className="bgGrayTitle rl-total-text"> Distance Charges </Title>
          </Col>

          <Col className="col-5 col-md-3 col-lg-3 rl-order-value">
            <span className="bgGrayTitle rl-color-block rl-total-text">
              $ {orderSnap.distanceCharge}
            </span>
          </Col>
        </Row>
      ) : null}

      {orderSnap.discount && orderSnap.discount > 0 ? (
        <Row>
          <Col className="col-7 col-md-4 col-lg-4">
            <Title className="bgGrayTitle rl-total-text"> Discount </Title>
            {planReqData.discount_code && (
              <span className="rl-save-text">( Discount code is <strong className="rl-discount--color">{planReqData.discount_code} </strong> )</span>
            )}
          </Col>

          <Col className="col-5 col-md-3 col-lg-3 rl-order-value">
            <span className="bgGrayTitle rl-discount--color rl-total-text">
              -$ {orderSnap?.discount}
            </span>
          </Col>
        </Row>
      ) : null}

      {orderSnap.availableCredits && orderSnap.availableCredits > 0 ? (
        <Row>
          <Col className="col-7 col-md-4 col-lg-4">
            <Title className="bgGrayTitle rl-total-text"> Credits </Title>
            <span className="rl-save-text">Used {orderSnap.usedCredits } out of {orderSnap.availableCredits} available (1 credit = ${affiliateConfig.creditValue.toFixed(2)}).</span>
            <CustomButton
              className="rl-btn-secondary mt-3"
              onClick={() => {
                setShowUseCreditsModal(true);
              }}
            >
              Apply Credits
            </CustomButton>
          </Col>

          <Col className="col-5 col-md-3 col-lg-3 rl-order-value">
            <span className="bgGrayTitle rl-discount--color rl-total-text">
              -$ {orderSnap.usedCredits * affiliateConfig.creditValue}
            </span>
          </Col>
          <CustomModal
            showConfirmCallToAction={true}
            show={showUseCreditsModal}
            close={() => setShowUseCreditsModal(false)}
            header={true}
            headerTitle="Use Affiliate Credits"
            size="md"
            className="rl-custom-modal"
            control={control}
            >
              <Modal.Body className="rl_modal rl-template-modal">
                <Form className="form" autoComplete="off"
                  onSubmit={handleSubmit(onSubmit)}
                >
                  <Row>
                    <Col className="col-6">
                    <div className="h4 text-start">
                      You have {orderSnap.availableCredits} credits available. Each credit is worth ${affiliateConfig.creditValue.toFixed(0)}.
                    </div>
                    <div className="h4 text-start">
                    Using your credits will reduce your total by ${(orderSnap.availableCredits * affiliateConfig.creditValue).toFixed(0)}.
                    Order value cannot be reduced below $0.
                    </div>
                    </Col>
                    <Col className="col-6 form-group">
                      <FormInputNumber
                        label="Use Credits"
                        name="usedCredits"
                        control={control}
                        initialValue={orderSnap.usedCredits || 0}
                        customOnChange={(e) => {
  //                        setValue("usedCredits", e.target.value);
                        }}
                        minValue={0}
                        maxValue={Math.min(orderSnap.availableCredits,orderSnap.netTotal / affiliateConfig.creditValue)}
                        />
                    </Col>
                  </Row>
                  <ButtonGroup className="my-3">
                    <CustomButton
                      className="btn btn-secondary rl-btn-secondary"
                      onClick={ () => setShowUseCreditsModal(false) }
                    >
                      Cancel
                    </CustomButton>
                    <CustomButton
                      className="btn btn-primary rl-btn-primary mx-2"
                      type="submit"
                    >
                      Apply Credits
                    </CustomButton>
                  </ButtonGroup>
                </Form>
              </Modal.Body>
            </CustomModal>
        </Row>
      ) : null}
      <hr className="rl-total-hr" />
      <Row>
        <Col className="col-7 col-md-4 col-lg-4">
          <Title className="bgGrayTitle rl-total-text">Your Total</Title>
        </Col>
        <Col className="col-5 col-md-3 col-lg-3 rl-order-value">
          <span className="bgGrayTitle rl-color-block rl-total-text">
            $ {adjustedYourTotal}
          </span>
        </Col>
      </Row>

      <Row className="mt-4">
        <Col>
          <CustomButton
            className="rl-btn-primary"
            onClick={() =>
              navigate(
                `/pricing/${selectedPlan.name}?square_foot=${planReqData.square_foot}&zipcode=${planReqData.zip_code}`
              )
            }
          >
            Add Service
          </CustomButton>
        </Col>
      </Row>
    </>
  );
};

export default OrderTotalWidget;
