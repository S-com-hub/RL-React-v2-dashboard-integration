import React, { Dispatch, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
// react-hook-form
import { yupResolver } from "@hookform/resolvers/yup";
import { CreditCardSchema, FormCreditCard } from "./CreditCardSchema";
import { FormProvider, useForm, useWatch } from "react-hook-form";
// redux
import { AcceptJsHookConfig, AuthData, AuthNetEnvironment, useAcceptJs } from "react-acceptjs";
import {
  getCreditCardBillingAddressByID,
  getPaymentCardList,
  saveCard,
  setPayingCardId,
  updateCard,
} from "../../../redux/payment/payment.actions";
import { RootState } from "../../../redux/store";
import { useDispatch, useSelector } from "react-redux";
import { addTimeToOrder, checkoutOrder, clearOrder } from "../../../redux/order/order.actions";
// utils
import { splitOnSpace } from "../../../utils/Split";
// model
import { CheckoutModel, PaymentDetails } from "../../model/Checkout";
// ui
import { Col, Container, Form, Modal, Row } from "react-bootstrap";
import { ArrowLeft, CreditCardFill } from "react-bootstrap-icons";
import { toast } from "react-toastify";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { FormInputCheckbox } from "../../../shared/components/FormComponents/FormInputCheckbox";
import CreditCard from "./CreditCard";
import CreditCardList from "./CreditCardList";
import { PackageModel } from "../../../shared/model/Package";
import { clearDataFromLocalStorage } from "../../../utils/FileReader";
import ToastSpinner from "../../../shared/components/ToastSpinner/ToastSpinner";
import { AUTH_LOGIN_ID, AUTH_PUBLIC_KEY } from "../../../config";
import { Typography } from "@mui/material";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";

//accept js Interface
interface BasicCardInfo {
  cardNumber: string;
  cardCode?: string;
  month: string;
  year: string;
}
interface CreditCardContainerProps {
  card_selected?: boolean;
  from: string;
  onSubmitDefault?: any;
  onCancel?: any;
  // selectedPaymentData?: any;
  parent_data?: any;
}
const authData: AuthData = {
  apiLoginID: AUTH_LOGIN_ID,
  clientKey: AUTH_PUBLIC_KEY,
};


const environment: AuthNetEnvironment = process.env.REACT_APP_AUTH_ENV == 'PRODUCTION' ? 'PRODUCTION' : 'SANDBOX';

const CreditCardContainer: React.FunctionComponent<
  CreditCardContainerProps
> = ({ from, onSubmitDefault, onCancel, parent_data }) => {
  const { id } = useParams();
  const admin = useSelector((state: RootState) => state.admin.admin);
  const navigate = useNavigate();
  let location = useLocation();
  const key = location?.state?.key;
  const selectedPlan: PackageModel = useSelector((state: RootState) => state.plan.selectedPlan);
  const dispatch: Dispatch<any> = useDispatch();
  const billing_info: any = useSelector((state: RootState) => state.payment.billingAddress);
  const user: any = useSelector((state: RootState) => state.user.user);
  const selectedChildAccount = useSelector((state: RootState) => state.order.propertyDetail.prop_on_behalf);
  const { dispatchData, loading, error } = useAcceptJs({ environment, authData });
  const methods = useForm<FormCreditCard>({
    resolver: yupResolver(CreditCardSchema),
    mode: "all",
  });
  const {
    handleSubmit,
    control,
    setValue,
    clearErrors,
    getValues,
    formState: { isValid, errors, isSubmitting },
  } = methods;
  const [visibleForm, setVisibleForm] = React.useState<boolean | null>(false);
  const [type, setType] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [showCardAddModal, setShowCardAddModal] = React.useState<boolean>(false);
  const [cardIdentifier, setCardIdentifier] = React.useState<{
    card_details: any;
    type: string;
  } | null>(null);

  const [cardCount, setCardCount] = React.useState<{
    card_count: any;
  } | null>(null);
  const [isInvoiceCustomer, setIsInvoiceCustomer] = React.useState<boolean>(user.is_invoice_customer);
  React.useEffect(() => {
    if (admin) {
      dispatch(getPaymentCardList(null, +id));
    } else {
      dispatch(getPaymentCardList(selectedChildAccount));
    }
  }, []);

  React.useEffect(() => {
    setType(type); 
    clearErrors();
  }, [type]);

  React.useEffect(() => {
    if (cardIdentifier) {
      if (cardIdentifier.type === "edit") {
        setVisibleForm(true);
        setType("edit");
      }
      if (cardIdentifier.type === "default") {
        setVisibleForm(false);
        setType("default");
      }
    } else {
      setVisibleForm(null);
      setType(null);
    }
    setValue("new_card", false);
    clearErrors();
  }, [cardIdentifier]);

  const toggleModalCardAdd = () => {
    setVisibleForm(true)
    setShowCardAddModal(true)
    setType("create");
    setValue("new_card", true);
  }
  const toggleModalCardAdds = () => {
    setVisibleForm((v) => !v)
    setShowCardAddModal((v) => !v)
    setType(null);
    setValue("new_card", false);
  }
  const editCardHandler = async (data) => {
    if (admin) {
      await dispatch(getCreditCardBillingAddressByID(data?.card_details?.id, +id));
      await setCardIdentifier(data);
    } else {
      await dispatch(getCreditCardBillingAddressByID(data?.card_details?.id));
      await setCardIdentifier(data);
    }

  };

  const setCardCountHandler = async (data) => {
    await setCardCount(data);
  };

  React.useEffect(() => {
    if (billing_info && type !== "create") {
      const { address, city, state, zip, firstName, lastName, isPrimary } =
        billing_info;

      setValue("billing_details.address", address);
      setValue("billing_details.city", city);
      setValue("billing_details.state", state);
      setValue("billing_details.zip_code", zip);
      setValue("billing_details.full_name", `${firstName} ${lastName}`);
      setValue("card_details.make_primary", isPrimary ? true : false);
    } else {
      setValue("billing_details.address", "");
      setValue("billing_details.city", "");
      setValue("billing_details.state", "");
      setValue("billing_details.zip_code", "");
      setValue("billing_details.full_name", "");
      setValue("card_details.make_primary", false);
      setValue("card_details.card_number", "");
      //setValue("card_details.cvv", "");
      setValue("card_details.month", "");
      setValue("card_details.year", "");
    }
  }, [billing_info, type]);

  const newCardCheckHandler = (e: any) => {
    if (e.target.checked) {
      setVisibleForm(e.target.checked);
      setType("create");
    } else {
      setVisibleForm(null);
      setType(null);
    }
  };
  const setCardData = (data: FormCreditCard) => {
    const card_data = {
      card_details: {
        is_primary: data?.card_details?.make_primary ? 1 : 0,
        first_name:
          data?.billing_details?.full_name &&
          splitOnSpace(data?.billing_details?.full_name)[0],
        last_name:
          data?.billing_details?.full_name &&
          splitOnSpace(data?.billing_details?.full_name)[1],
        opp_data: null,
        remember_payment: data?.card_details?.remember_payment,
        exp_month: data.card_details.month,
        exp_year: data.card_details.year,
        last_four: data.card_details.card_number ? data.card_details.card_number.slice(-4) : "",
      },
      billing_address: {
        address: data.billing_details.address,
        city: data.billing_details.city,
        state: data.billing_details.state,
        zipcode: data.billing_details.zip_code,
      },
    };

    return card_data;
  };

  const handlePaymentMethodWarning = async (new_card_stat: boolean) => {
    if (from === 'order-summary' && isInvoiceCustomer) {
      return true;
    }
    else if (from === "order-summary" && !cardIdentifier && !new_card_stat) {
      toast.warning(
        "Before proceeding, please make sure to add a payment method to complete your order.", { autoClose: false }
      );
      return false;
    }
    return true;
  };


  const onSubmit = async (data: FormCreditCard, event) => {
    const clickedButton = event?.nativeEvent?.submitter?.value;
    try {
      toast.dismiss();

      // If all promises are successful and no errors were set
      if (await handlePaymentMethodWarning(data.new_card)) {

        let checkout_data: CheckoutModel;
        let card_data, new_card_stat;
        let payment_details: PaymentDetails;
        card_data = setCardData(data);

        if (!isInvoiceCustomer) {
          new_card_stat = getValues("new_card");
          payment_details = {
            card_details: card_data.card_details,
            billing_address: card_data.billing_address,
            payment_profile_id: new_card_stat
              ? null
              : cardIdentifier.card_details.id,
          };
        }

        if (type === "edit") {
          if (admin) {
            dispatch(
              updateCard(card_data, cardIdentifier?.card_details?.id, +id)
            );
          } else {
            dispatch(
              updateCard(card_data, cardIdentifier?.card_details?.id)
            );
          }

          //dispatch(getPaymentCardList());
          setVisibleForm(null);
          setType(null);
        }

        if (type === "create") {
          const cardData: BasicCardInfo = {
            cardNumber: data.card_details.card_number,
            //cardCode: data.card_details.cvv,
            month: data.card_details.month,
            year: data.card_details.year,
          };

          try {
            var response = await dispatchData({ cardData });
            if (response) {
              card_data.card_details.opp_data = response.opaqueData.dataValue;
              if ((from === "order-summary" && clickedButton == "addCard") || (from !== "order-summary")) {
                let regMessage;
                try {
                  const loadingToastId = toast(
                    <ToastSpinner message="Processing..." type="loading" />,
                    {
                      closeButton: false,
                      autoClose: false,
                    }
                  );
                  regMessage = response.messages.resultCode
                  if (admin) {
                    await dispatch(saveCard(card_data, +id));
                  } else {
                    await dispatch(saveCard(card_data));
                  }
                  toast.dismiss(loadingToastId);

                  if (regMessage === "Ok") {
                    toast.success(
                      <ToastSpinner message="Card successfully added" type="success" />
                    );
                    await setVisibleForm(null);
                    await setType(null);
                    if (admin) {
                      await dispatch(getPaymentCardList(null, +id));
                    } else {
                      await dispatch(getPaymentCardList());
                    }
                  } else {
                    toast.error(
                      <ToastSpinner
                        message="Card Action failed. Please try again."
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
            }
          } catch (error: any) {
            if (
              error.messages &&
              error.messages.message &&
              error.messages.message[0]
            ) {
              toast.warning(error.messages.message[0].text, { autoClose: false });
            }
          }
        }

        if (from === "order-summary" && type !== "edit" && clickedButton !== "addCard") {
          checkout_data = parent_data;
          if (!isInvoiceCustomer) checkout_data.payment_details = payment_details;
          let regMessage;
          try {
            await clearDataFromLocalStorage("selectedFile");
            try {
              const loadingToastId = toast(
                <ToastSpinner message="Processing..." type="loading" />,
                {
                  closeButton: false,
                  autoClose: false,
                }
              );
              //Requires 'await'
              if (type === 'default' || response?.messages?.resultCode === "Ok" || isInvoiceCustomer) {
                regMessage = await dispatch(checkoutOrder(checkout_data));
              }
              toast.dismiss(loadingToastId);
              if (regMessage?.data?.status?.message === "Success") {
                dispatch(addTimeToOrder({time:regMessage?.data?.data?.order?.serviceTime}))
                // toast.success(`Your order placed successfully`);              
                toast.success(
                  <ToastSpinner message="order successful" type="success" />
                );
                dispatch(setPayingCardId(null));
                navigate(`/pricing/${selectedPlan.code}/thank-you`);
              } else {
                toast.error(
                  <ToastSpinner
                    message="Order failed. Please try again."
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
            // Handle success
          } catch (error) {
            toast.warning(error, { autoClose: false });
          }
        }

        if (type === null || type === "default") {
          if (from !== "order-summary") {
            await onSubmitDefault();
          }
        }
      }
    } catch (error) {
      console.error(error);
    }
  };
  const [primaryCard, setPrimaryCard] = useState<any>("");
  useEffect(() => {
    if (primaryCard && billing_info?.isPrimary === 0) {
      let cardData = {
        card_details: {
          is_primary: 1,
          first_name:
            billing_info?.firstName,
          last_name:
            billing_info?.lastName,
          opp_data: null,
        },
        billing_address: {
          address: billing_info?.address,
          city: billing_info?.city,
          state: billing_info?.state,
          zipcode: billing_info?.zip,
        },
      }
      if (admin) {
        dispatch(
          updateCard(cardData, primaryCard, +id)
        );
      } else {
        dispatch(
          updateCard(cardData, primaryCard)
        );
      }

      //dispatch(getPaymentCardList());
      setVisibleForm(null);
      setType(null);
      setPrimaryCard("")
    }
  }, [primaryCard, billing_info])



  return (
    <FormProvider {...methods}>
      <Form id="your-form-id" onSubmit={handleSubmit(onSubmit)} className=" " autoComplete="off">
        {isInvoiceCustomer && from === "order-summary" ? (
          <div className="form credit-form">
            <Row className="rl-card-option-content">
              <Col md={12} className="rl-card-option text-danger">
                <Typography variant="h5">
                  You will receive an invoice for your order
                </Typography>
              </Col>
            </Row>
          </div>
        ) : (
          <div className="form credit-form rl-card-info rl-card-details">
            <Row className="rl-card-option-content">
              <Col md={12} className="rl-card-option">
                <div className="rl-card-option-item">
                  <div className="rl-card-option-item-block">
                    <CreditCardFill />
                    <span>Existing Credit Card</span>
                  </div>
                </div>
              </Col>
              {/* <Col md={12} className="rl-card-option"></Col> */}
            </Row>

            <Row>
              <Col md={12}>
                <CreditCardList
                  setPrimaryCard={setPrimaryCard}
                  onCardSelect={(data) => editCardHandler(data)}
                  onCardCountReturned={(data) => setCardCountHandler(data)}
                  from={from}
                  currentUserId={admin ? +id : user.id}
                />
              </Col>

              <Row className="rl-card-option-content">
                <Col
                  md={12}
                  className={
                    getValues("new_card") && from !== "order-summary"
                      ? "rl-card-option rl-creditcard-checked"
                      : "rl-card-option"
                  }
                >
                  <div className="rl-card-option-item">
                    <div className="rl-card-option-item-block">
                      <label className="rl-cardCheckBox">
                        {
                          from === "order-summary" ?
                            <CustomButton
                              className="rl-btn-primary"
                              onClick={() => toggleModalCardAdd()}
                            >
                              <CreditCardFill />
                              New Credit Card
                            </CustomButton>
                            :
                            <>
                              <CreditCardFill />
                              <span>New Credit Card</span>
                              <FormInputCheckbox
                                name="new_card"
                                control={control}
                                label=""
                                customOnChange={(e) =>
                                  newCardCheckHandler(e)}
                                setValue={setValue}
                              />
                            </>
                        }
                      </label>
                    </div>
                  </div>

                </Col>
              </Row>
              {!isLoading && (
                <Col
                  md={12}
                  className={
                    from === "order-summary"
                      ? "rl-order-summary-form"
                      : "rl-profile-form"
                  }
                >
                  {from === "order-summary" && visibleForm && type == 'create' ?
                    <CustomModal
                      showConfirmCallToAction={true}
                      show={showCardAddModal}
                      close={toggleModalCardAdds}
                      footer={false}
                      header={true}
                      headerTitle="Add Credit Card"
                      size="lg"
                      className="rl-custom-modal"
                    >
                      <Modal.Body className="reset-password rl-modal rl-template-modal">
                        <div className="credit-card-add">
                          <CreditCard
                            from={from}
                            visible={visibleForm}
                            formType={type}
                            card_id={cardIdentifier?.card_details?.id}
                          />
                          <CustomButton
                            className="btn btn-primary next-btn rl-btn-primary mb-3"
                            type="submit"
                            name={"action"}
                            value={"addCard"}
                            form="your-form-id"
                          >
                            save
                          </CustomButton>
                        </div>
                      </Modal.Body>
                    </CustomModal>
                    :
                    <CreditCard
                      from={from}
                      visible={visibleForm}
                      formType={type}
                      card_id={cardIdentifier?.card_details?.id}
                    />
                  }
                </Col>
              )}
            </Row>
          </div>
        )}
        <div className="rl-mls-btn">
          <div
            className={
              from === "order-summary"
                ? "rl-mls-btn"
                : "rl-mls-btn rl-profile-form-btn"
            }
          >
            <div className="mt-5 rl-save-creditDetail">
              <CustomButton
                className="btn btn-primary next-btn rl-btn-primary"
                type="submit"
              >
                {from === "order-summary" ? (
                    <>
                      <span className={'fs-1'}>Order</span><br /> <span style={{fontSize: '.8rem', whiteSpace: 'nowrap'}}>I accept Terms of Service</span>
                    </>
                ) : (
                    "Save"
                )}
              </CustomButton>
              {typeof onCancel === "function" && (<CustomButton
                className={
                  from === "order-summary"
                    ? "back-btn"
                    : "btn btn-secondary back-btn rl-btn-secondary"
                }
                onClick={() => from === "order-summary" ? (key == 'yes' ? onCancel('yes') : onCancel()) : (onCancel())}
              >
                {from === "order-summary" && <ArrowLeft className="mx-2" />}
                {from === "order-summary" ? "Go Back" : "Cancel"}
              </CustomButton>)}

            </div>
          </div>
        </div>
      </Form>
    </FormProvider>
  );
};

export default CreditCardContainer;
