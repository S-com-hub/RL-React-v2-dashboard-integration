import React, { Dispatch } from "react";
import { useNavigate, useLocation } from "react-router-dom";
// hook-forms
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { DiscountCodesSchema, FormDiscountCodes } from "./DiscountCodesSchema";
// redux
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import {
  addDiscount,
  editDiscount,
  getDiscountById,
  resetDiscountState,
} from "../../../redux/discount/discount.action";
import UserService from "../../../api/user.service";
import BrokerageService from "../../../api/brokerage.service";
// modals
import { MarketModel } from "../../../shared/model/Market";
import { DiscountCodeModel } from "../../models/DiscountCode";
// utils
import { transformNameAndIdToOption } from "../../../utils/DropdownOptions";
import {
  dayJSUnixtoShortDateAnt,
  dayJStoShortDateAnt,
} from "../../../utils/DateFormat";
import { onBehalfTypesOptions } from "../../../constants/Consts";
// ui
import { ButtonGroup, Col, Container, Row, Form } from "react-bootstrap";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { Grid } from "@mui/material";
import Spinner from "../../../shared/components/Spinner/Spinner";

import { FormInputAsyncSelect } from "../../../shared/components/FormComponents/FormInputAsyncSelect";
import { FormInputCheckbox } from "../../../shared/components/FormComponents/FormInputCheckbox";
import { FormInputDateAnt } from "../../../shared/components/FormComponents/FormInputDateAnt";
import { FormInputDropdown } from "../../../shared/components/FormComponents/FormInputDropdown";
import { FormInputRadio } from "../../../shared/components/FormComponents/FormInputRadio";
import { FormInputSwitch } from "../../../shared/components/FormComponents/FormInputSwitch";
import { FormInputText } from "../../../shared/components/FormComponents/FormInputText";
import TabView from "../../../shared/components/Tab/TabView";
import DiscountPlans from "./DiscountPlans";
import DiscountServiceVariant from "./DiscountServiceVariant";
import { toast } from "react-toastify";


interface DiscountCodeProps {}

const DiscountCode: React.FunctionComponent<DiscountCodeProps> = () => {
  const selectedDiscountCode: DiscountCodeModel = useSelector(
    (state: RootState) => state.discount.selectedDiscount
  );

  const marketList: MarketModel[] = useSelector(
    (state: RootState) => state.market.marketList
  );

  const dispatch: Dispatch<any> = useDispatch();

  // navigate
  let navigate = useNavigate();
  const location = useLocation();

  // hook-forms
  const methods = useForm<FormDiscountCodes>({
    resolver: yupResolver(DiscountCodesSchema),
  });
  const { handleSubmit, control, reset, setValue, getValues } = methods;

  //market watch
  const w_market = useWatch({
    control,
    name: "market",
  });

  React.useEffect(() => {
    if (w_market) {
      setMarketId(w_market);
      setBrokerageId(null);
      setAgentId(null);
    } else setMarketId(null);
  }, [w_market]);

  //broker watch
  const w_broker = useWatch({
    control,
    name: "brokerage_id",
  });

  React.useEffect(() => {
    if (w_broker) {
      setBrokerageId(w_broker);
    } else setBrokerageId(null);
  }, [w_broker]);

  //broker watch
  const w_agent = useWatch({
    control,
    name: "customer_id",
  });

  React.useEffect(() => {
    if (w_agent) {
      setAgentId(w_agent);
    } else setAgentId(null);
  }, [w_agent]);

  //broker watch
  const w_on_behalf = useWatch({
    control,
    name: "onBehalf",
  });

  React.useEffect(() => {
    if (w_on_behalf) {
      // setValue("market", w_market);
      setOnbehalfOf(w_on_behalf);
      setAgentId(null);
    } else setOnbehalfOf(null);
  }, [w_on_behalf]);

  //   use states
  const [isEdit, setIsEdit] = React.useState<boolean>(false);
  const [pageDataLoaded, setPageDataLoaded] = React.useState<boolean>(false);

  const [brokerageId, setBrokerageId] = React.useState<number>(null);
  const [agentId, setAgentId] = React.useState<number>(null);
  const [agentKey, setAgentKey] = React.useState(0);
  const [marketId, setMarketId] = React.useState<number>(null);
  const [onBehalfOf, setOnbehalfOf] = React.useState<string>("");
  const [hasInvoiceDiscount, setHasInvoiceDiscount] = React.useState<boolean>(false);

  // tab
  const [show, setShow] = React.useState(true);
  const [index, setIndex] = React.useState<number>(0);
  const [tabsVisible, setTabsVisible] = React.useState<boolean>(false);

  // dropdowns
  const [marketOptions, setMarketOptions] = React.useState<any>([]);

  // new -price with variants package
  const [newPriceList, setNewPriceList] = React.useState<any>([]);
  // new -price with variants
  const [newServicePriceList, setNewServicePriceList] = React.useState<any>([]);

  // unmount
  React.useEffect(() => {
    return () => {
      reset();
      dispatch(resetDiscountState());
    };
  }, []);

  React.useEffect(() => {
    const fetchData = async () => {
      const pathIndex = location.pathname.split("/").pop().split("&")[0];
      const pathSegments = location.pathname.split("&");
      const userIdFromPath = pathSegments[1]?.split("=")[1];
      const userId = userIdFromPath ? userIdFromPath.split("&")[0] : null;

      const userTypeFromPath = pathSegments[2]?.split("=")[1];
      const userType = userTypeFromPath
        ? userTypeFromPath.split("&")[0]
        : null;

      if (+pathIndex > 0) {
        setIsEdit(true);
        dispatch(getDiscountById(+pathIndex));
      } else {
        setIsEdit(false);

        if (userId) {
          switch (userType) {
            case "Agent": {
              const response = await UserService.getUserById(+userId);
              setValue("market", "" + response.data.markets[0].id);
              setValue("agent", {
                label: `${response.data.username}`,
                value: `${response.data.id}`,
              });
              setValue("onBehalf", "agent");
              break;
            }
            case "Brokerage": {
              const response = await BrokerageService.getBrokerageById(userId);
              setValue("market", "" + response.market_id);
              setValue("brokerage", {
                label: `${response.name}`,
                value: `${response.id}`,
              });
              setValue("onBehalf", "brokerage");
              break;
            }
            case "Title Company": {
              const response = await UserService.getTitleCompanyById(userId);
              setValue("market", "" + response.market_id);
              setValue("titleCompany", {
                label: `${response.name}`,
                value: `${response.id}`,
              });
              setValue("onBehalf", "title-company");
              break;
            }
          }
        }
        setPageDataLoaded(true);
      }
    };

    fetchData();
  }, []);

  // edit set values
  React.useEffect(() => {
    if (selectedDiscountCode && isEdit) {
      if (selectedDiscountCode.is_common === 0) {
        setTabsVisible(false);
        setValue("is_straight", false);
      } else {
        setValue("is_straight", true);
        setTabsVisible(true);
      }
      setValue("code", selectedDiscountCode.code);
      setValue("market", "" + selectedDiscountCode.market_id);
      setMarketId(selectedDiscountCode.market_id);
      setValue("amount", selectedDiscountCode.amount);
      setValue("has_invoice_discount", selectedDiscountCode.has_invoice_discount === 1 ? true : false);
      setHasInvoiceDiscount(selectedDiscountCode.has_invoice_discount === 1 ? true : false);
      setValue("invoice_discount_amount", selectedDiscountCode.invoice_discount_amount ? selectedDiscountCode.invoice_discount_amount : 0); 
      let onBehalf: string;
      if (selectedDiscountCode.brokerage_id) {
        onBehalf = "brokerage";
      }
      if (selectedDiscountCode.title_company_id) {
        onBehalf = "title_company";
      }
      if (selectedDiscountCode.customer_id) {
        onBehalf = "agent";
      }
      setValue("onBehalf", onBehalf);
      setOnbehalfOf(onBehalf);
      if (selectedDiscountCode.expire_ts) {
        setValue(
          "expire_ts",
          dayJSUnixtoShortDateAnt(selectedDiscountCode.expire_ts)
        );
      }
      if (selectedDiscountCode.brokerage) {
        setBrokerageId(selectedDiscountCode.brokerage.id);
        setValue("brokerage", {
          label: `${selectedDiscountCode.brokerage.name}`,
          value: `${selectedDiscountCode.brokerage.id}`,
        });
      }
      if (selectedDiscountCode.customer) {
        setAgentId(selectedDiscountCode.customer.id);
        setValue("agent", {
          label: `${selectedDiscountCode.customer.username}`,
          value: `${selectedDiscountCode.customer.id}`,
        });
      }
      if (selectedDiscountCode.titleCompany) {
        setValue("titleCompany", {
          label: `${selectedDiscountCode.titleCompany.name}`,
          value: `${selectedDiscountCode.titleCompany.id}`,
        });
      }
      if (
        selectedDiscountCode.recurrent &&
        selectedDiscountCode.recurrent > 0
      ) {
        setValue("recurrent", true);
      } else {
        setValue("recurrent", false);
      }
    }
    return () => {
      // Code to run after all setValue calls are done
      setPageDataLoaded(true);
      if (!isEdit) {
        reset();
      }
    };
  }, [selectedDiscountCode]);

  // market dropdown
  React.useEffect(() => {
    if (marketList) {
      const marketOptionsDropDown = transformNameAndIdToOption(marketList);
      setMarketOptions(marketOptionsDropDown);
    }
  }, [marketList]);

  // handle market change
  const handleMarketChange = (e: any) => {
    setValue("market", e.target.value);
    setValue("brokerage_id", null);
    setValue("customer_id", null);
    setValue("brokerage", null);
    setValue("agent", null);
    setBrokerageId(null);
    setAgentId(null);
    setValue("onBehalf", null);
    setOnbehalfOf(null);
  };
  // handle market change
  const handleBrokerChange = (e: any) => {
    const newBrokerageId = e === null ? null : e.value;

    setBrokerageId(newBrokerageId);
    setValue("brokerage_id", newBrokerageId);
    setValue("customer_id", null);
    setValue("agent", null);
    setAgentKey(agentKey + 1);
  };
  // handle market change
  const handleAgentChange = (e: any) => {
    const newAgentId = e === null ? null : e.value;
    setValue("customer_id", newAgentId);
    setAgentId(newAgentId);
  };

  // handle on behalf
  const handleOnBehalf = (evt: any) => {
    setValue("onBehalf", evt.target.value);
    setValue("brokerage_id", null);
    setValue("customer_id", null);
    setValue("brokerage", null);
    setValue("agent", null);
  };

  const handleToggleVisible = (e: any) => {
    if (e) {
      setTabsVisible(true);
    } else {
      setTabsVisible(false);
    }
  };

  const handleToggleInvoiceDiscount = (e: any) => {
    if (e) {
      setHasInvoiceDiscount(true);
      setValue("has_invoice_discount", true);
    } else {
      setHasInvoiceDiscount(false);
      setValue("has_invoice_discount", false);
    }
  };

  const onSubmit = async (data: FormDiscountCodes) => {
    toast.dismiss();
    const {
      code,
      agent,
      brokerage,
      titleCompany,
      amount,
      expire_ts,
      recurrent,
      market,
      is_straight,
      has_invoice_discount,
      invoice_discount_amount,
    } = data;

    // active inactive status
    let recurrentStatus: number = 0;
    if (recurrent) {
      recurrentStatus = 1;
    } else {
      recurrentStatus = 0;
    }

    let discountData: DiscountCodeModel = {
      market_id: +market,
      code,
      expire_time: expire_ts ? dayJStoShortDateAnt(expire_ts) : null,
      recurrent: recurrentStatus,
      customer_id: onBehalfOf === "agent" ? +agent?.value : null,
      brokerage_id: onBehalfOf === "brokerage" ? +brokerage?.value : null,
      title_company_id:
        onBehalfOf === "title-company" ? +titleCompany?.value : null,
      amount: amount ? +amount : 0,
      is_common: is_straight ? 1 : 0,
      packageProduct: newPriceList,
      products: newServicePriceList,
      has_invoice_discount: has_invoice_discount ? 1 : 0,
      invoice_discount_amount: has_invoice_discount ? +invoice_discount_amount : 0,
    };

    let regMesasage;
    if (isEdit) {
      try {
        regMesasage = await dispatch(
          editDiscount(discountData, selectedDiscountCode.id)
        );
        if (regMesasage === "success") {
          toast.success(`Discount ${discountData.code} updated successfully`);
          navigate(-1);
        }
        // Handle success
      } catch (error) {
        // Handle failure or unexpected errors
        toast.warning(error, { autoClose: false });
      }
    } else {
      try {
        regMesasage = await dispatch(addDiscount(discountData));
        if (regMesasage === "success") {
          toast.success(`Discount ${discountData.code} created successfully`);
          navigate(-1);
        }
        // Handle success
      } catch (error) {
        // Handle failure or unexpected errors
        toast.warning(error);
      }
    }
  };

  const updatePackageDiscountServices = (data) => {
    const existingIndex = newPriceList.find(
      (item) => item.package_product_id === data.package_variant_id
    );

    if (existingIndex) {
      setNewPriceList((prevList) =>
        prevList.map((item) =>
          item.package_product_id === existingIndex.package_product_id
            ? { ...item, discount_price: +data.new_price }
            : item
        )
      );
    } else {
      setNewPriceList((prevList) => [
        ...prevList.filter(
          (item) => item.package_product_id !== data.package_variant_id
        ),
        {
          package_product_id: data.package_variant_id,
          discount_price: +data.new_price,
        },
      ]);
    }
  };
  const updateServicesDiscount = (data) => {
    const existingIndex = newServicePriceList.find(
      (item) => item.product_variant_id === data.product_variant_id
    );

    if (existingIndex) {
      setNewServicePriceList((prevList) =>
        prevList.map((item) =>
          item.product_variant_id === existingIndex.product_variant_id
            ? {
                ...item,
                discount_price: data.new_price
                  ? +data.new_price
                  : item.discount_price,
                visibility: data.visibility,
              }
            : item
        )
      );
    } else {
      setNewServicePriceList((prevList) => [
        ...prevList.filter(
          (item) => item.product_variant_id !== data.product_variant_id
        ),
        {
          product_variant_id: data.product_variant_id,
          discount_price: +data.new_price,
          visibility: +data.visibility,
        },
      ]);
    }
  };
  const updateServicesDiscountVisibility = (data) => {
    const existingIndex = newServicePriceList.find(
      (item) => item.product_variant_id === data.product_variant_id
    );

    if (existingIndex) {
      setNewServicePriceList((prevList) =>
        prevList.map((item) =>
          item.product_variant_id === existingIndex.product_variant_id
            ? {
                ...item,
                visibility: data.visibility,
                discount_price: item.discount_price,
              }
            : item
        )
      );
    } else {
      setNewServicePriceList((prevList) => [
        ...prevList.filter(
          (item) => item.product_variant_id !== data.product_variant_id
        ),
        {
          // i want to get item here
          product_variant_id: data.product_variant_id,
          visibility: +data.visibility,
        },
      ]);
    }
  };

  return (
    <Container fluid className="rl-add-discountcode">
      <div className="rl-custom-form rl-admin-form-bg">
        <>
          {pageDataLoaded ? (
            <Row>
              <Col lg={12} md={12} sm={12} xs={12} className="custom-form-bg">
                <Row>
                  <Col md="auto" className="flex_center">
                    <h1 className="rl-page-title mb-4">
                      {isEdit ? "Update" : "Create"} Discount Code
                    </h1>
                  </Col>
                </Row>
                <Form onSubmit={handleSubmit(onSubmit)} className="mt-3">
                  <Row>
                    <Col lg={5} md={5} sm={12} xs={12}>
                      <Row>
                        <Col
                          md={5}
                          lg={5}
                          className="form-group rl-dropdown-content rl-select-noinput"
                        >
                          <FormInputDropdown
                            name="market"
                            control={control}
                            label="Select Market"
                            options={marketOptions}
                            setValue={setValue}
                            customOnChange={(e) => handleMarketChange(e)}
                            showEndAdornment={false}
                          />
                        </Col>
                      </Row>

                      {marketId && (
                        <div>
                          <Row className="mt-3">
                            <Col className="form-group rl-radiobutton-list rl-custom-radio">
                              <FormInputRadio
                                name="onBehalf"
                                control={control}
                                options={onBehalfTypesOptions}
                                onChange={(event) => handleOnBehalf(event)}
                              />
                            </Col>
                          </Row>

                          <Row className="rl-dropdown-content">
                            {(onBehalfOf === "brokerage" ||
                              onBehalfOf === "agent") && (
                              <Col className="form-group select-agent rl-dropdown-select  rl-dropdown-content rl-dropdown-option rl-dropdown-custom select-agent mb-3">
                                <FormInputAsyncSelect
                                  label="Brokerage"
                                  name="brokerage"
                                  filter={{ marketId: marketId }}
                                  control={control}
                                  type="brokerage"
                                  customOnChange={(e) => handleBrokerChange(e)}
                                />
                              </Col>
                            )}
                            {onBehalfOf === "agent" && (
                              <Col className="form-group select-agent rl-dropdown-select  rl-dropdown-content rl-dropdown-option rl-dropdown-custom select-agent mb-3">
                                <FormInputAsyncSelect
                                  key={agentKey}
                                  label="Agent"
                                  name="agent"
                                  control={control}
                                  filter={{
                                    ...(brokerageId && {
                                      brokerageId: brokerageId,
                                    }),
                                    marketId: marketId,
                                  }}
                                  type="agent"
                                  customOnChange={(e) => handleAgentChange(e)}
                                />
                              </Col>
                            )}
                            {onBehalfOf === "title-company" && (
                              <Col className="form-group select-agent rl-dropdown-select  rl-dropdown-content rl-dropdown-option rl-dropdown-custom select-agent mb-3">
                                <FormInputAsyncSelect
                                  label="Title Company"
                                  name="titleCompany"
                                  control={control}
                                  filter={{ marketId: marketId }}
                                  type="title-company"
                                />
                              </Col>
                            )}
                          </Row>
                        </div>
                      )}
                      <Row className="mt-4">
                        <Col className="form-group">
                          <FormInputText
                            placeholder="Discount Code"
                            name="code"
                            control={control}
                            label="Discount Code"
                          />
                        </Col>
                        <Col className="form-group rl-dollar-block" disabled>
                          <FormInputText
                            disabled={tabsVisible}
                            name="amount"
                            control={control}
                            label="Amount"
                            type="number"
                            // onBlur={(event) => setAmountBlur(event)}
                          />
                        </Col>
                        <Col className="form-group rl-expire-date rl-calender rl-calender-content">
                          <FormInputDateAnt
                            name={"expire_ts"}
                            control={control}
                            placeholder={"YYYY-MM-DD"}
                            label="Expiration Date"
                          />
                        </Col>
                      </Row>
                      <Row>
                        <Col className="form-group rl-superadmin-toggle rl-custom-toggle col-md-auto">
                          <Grid
                            component="label"
                            container
                            alignItems="center"
                            spacing={1}
                          >
                            <Grid item>ONE TIME USE</Grid>
                            <Grid item>
                              <FormInputSwitch
                                name="recurrent"
                                label=""
                                control={control}
                              />
                            </Grid>
                            <Grid item>RECURRING</Grid>
                          </Grid>
                        </Col>
                      </Row>
                      <Row>
                        <Col className="mx-3">
                          <div className="flex_center mb-4">
                            <div className="no-asterisk rl_radio_form">
                              <FormInputCheckbox
                                name="has_invoice_discount"
                                control={control}
                                label=" "
                                customOnChange={(e) => {
                                  handleToggleInvoiceDiscount(e.target.checked);
                                }}
                              />
                            </div>
                            <div className="">
                              <span className="terms_of_use_text">
                                Invoice Discount
                              </span>
                            </div>
                          </div>
                        </Col>
                        <Col className="" >
                          {getValues("has_invoice_discount") && (
                            <FormInputText
                              name="invoice_discount_amount"
                              control={control}
                              label="Invoice Discount Amount"
                              type="number"
                            />
                          )}
                        </Col>
                      </Row>
                      <Row>
                        <Col className="form-group mx-3">
                          <div className="flex_center mb-4">
                            <div className="form-group no-asterisk rl_radio_form">
                              <FormInputCheckbox
                                name="is_straight"
                                control={control}
                                label=" "
                                customOnChange={(e) => {
                                  handleToggleVisible(e.target.checked);
                                }}
                              />
                            </div>
                            <div className="">
                              <span className="terms_of_use_text">
                                Apply discount for package and service
                              </span>
                            </div>
                          </div>
                        </Col>
                      </Row>
                    </Col>
                  </Row>

                  {tabsVisible && (
                    <div className="mt-5 rl-tab-block">
                      <TabView
                        selectedTab={index}
                        type="admin-discount"
                        getTabIndex={setIndex}
                        tabs={[
                          {
                            show,
                            label: "packages",
                            children: (
                              <DiscountPlans
                                onNewPriceReceived={(data) =>
                                  updatePackageDiscountServices(data)
                                }
                                market_id={getValues("market")}
                                agent_id={getValues("agent.value")}
                                brokerage_id={brokerageId}
                                discount_id={
                                  +location.pathname.split("/").pop()
                                }
                              />
                            ),
                          },
                          {
                            show: show,
                            label: "services",
                            children: (
                              <DiscountServiceVariant
                                onServicePriceChange={(data) =>
                                  updateServicesDiscount(data)
                                }
                                // onServiceVisibilityChange={(data) =>
                                //   updateServicesDiscountVisibility(data)
                                // }
                                market_id={getValues("market")}
                                discount_code_id={
                                  +location.pathname.split("/").pop()
                                }
                              />
                            ),
                          },
                        ]}
                      />
                    </div>
                  )}

                  <ButtonGroup className="my-3">
                    <CustomButton
                      type="submit"
                      className="btn btn-primary me-2 rl-btn-primary"
                    >
                      {isEdit ? "Update" : "Create"}
                    </CustomButton>
                    <CustomButton
                      onClick={() => navigate(-1)}
                      className="btn btn-cancel mx-2 rl-btn-secondary"
                    >
                      Cancel
                    </CustomButton>
                  </ButtonGroup>
                </Form>
              </Col>
            </Row>
          ) : (
            <Spinner />
          )}
        </>
      </div>
    </Container>
  );
};

export default DiscountCode;
