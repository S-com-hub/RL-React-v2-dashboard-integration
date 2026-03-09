import React, { Dispatch } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
// hook-forms
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { CustomPackageSchema, FormCustomPackage } from "./CustomPlanSchema";
// redux
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import {
  getPackageById,
  getPlans,
  resetPlanState,
} from "../../../redux/plan/plan.actions";
import UserService from "../../../api/user.service";
import BrokerageService from "../../../api/brokerage.service";
// modals
import { PackageModel } from "../../../shared/model/Package";
import { MarketModel } from "../../../shared/model/Market";
// utils
import { transformNameAndIdToOption } from "../../../utils/DropdownOptions";
import { onBehalfTypesOptionsWithoutTC } from "../../../constants/Consts";
import { groupBy } from "../../../utils/GroupBy";
// ui
import { Col, Form, Row } from "react-bootstrap";
import { FormInputDropdown } from "../../../shared/components/FormComponents/FormInputDropdown";
import { FormInputRadio } from "../../../shared/components/FormComponents/FormInputRadio";
import { FormInputAsyncSelect } from "../../../shared/components/FormComponents/FormInputAsyncSelect";
import TabView from "../../../shared/components/Tab/TabView";
import CustomPlanView from "./CustomPlanView";
import CustomPlanEdit from "./CustomPlanEdit";
import Spinner from "../../../shared/components/Spinner/Spinner";

interface CustomPlanProps {}

const CustomPlan: React.FunctionComponent<CustomPlanProps> = () => {
  const dispatch: Dispatch<any> = useDispatch();
  const location = useLocation();

  const plansList: PackageModel[] = useSelector((state: RootState) => state.plan.plans);
  const marketList: MarketModel[] = useSelector((state: RootState) => state.market.marketList);
  const activePackage: PackageModel = useSelector((state: RootState) => state.plan.selectedPlan);
  // hook-forms
  const methods = useForm<FormCustomPackage>({
    resolver: yupResolver(CustomPackageSchema),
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

  // luxury standard
  const [standardPlans, setStandardPlans] = React.useState<any>([]);
  const [luxuryPlans, setLuxuryPlans] = React.useState<any>([]);
  const [searchParams, setSearchParams] = useSearchParams();


  // tabIndex
  const [tabIndex, setTabIndex] = React.useState<number>(0);

  const [brokerageId, setBrokerageId] = React.useState<number>(null);
  const [agentId, setAgentId] = React.useState<number>(null);
  const [agentKey, setAgentKey] = React.useState(0);
  const [marketId, setMarketId] = React.useState<number>(null);

  const [onBehalfOf, setOnbehalfOf] = React.useState<string>("");

  // dropdowns
  const [marketOptions, setMarketOptions] = React.useState<any>([]);

  const [selectedPackageHasParent, setSelectedPackageHasParent] =
    React.useState<boolean>(true);

  const [selectedPackageParent, setSelectedPackageParent] =
    React.useState<any>(null);

  const [pageDataLoaded, setPageDataLoaded] = React.useState<boolean>(false);

  React.useEffect(() => {

    const fetchData = async () => {
      const userId = searchParams.get("userId");
      const userType = searchParams.get("userType")

      if (userId) {
        console.log(userId);
        switch (userType) {
          case "Agent": {
            const response = await UserService.getUserById(+userId);
            if (response.data.markets && response.data.markets.length > 0) {
              setValue("market", "" + response.data.markets[0].id);
            }
            setValue("agent", {
              label: `${response.data.username}`,
              value: `${response.data.id}`,
            });
            setValue("onBehalf", "agent");
            handleAgentChange({value: userId});
            break;
          }
          case "Brokerage": {
            const response = await BrokerageService.getBrokerageById(""+userId);
            setValue("market", "" + response.market_id);
            setValue("brokerage", {
              label: `${response.name}`,
              value: `${response.id}`,
            });
            setValue("onBehalf", "brokerage");
            setBrokerageId(parseInt(userId));
            break;
          }
        }
      }

      setPageDataLoaded(true);
    };

    fetchData();
  }, []);

  // market dropdown
  React.useEffect(() => {
    if (marketList) {
      const marketOptionsDropDown = transformNameAndIdToOption(marketList);
      setMarketOptions(marketOptionsDropDown);
    }
  }, [marketList]);

  React.useEffect(() => {
    if (plansList) {
      const { Luxury, Standard } = groupBy(plansList, "package_type");
      setStandardPlans(Standard);
      setLuxuryPlans(Luxury);
    }
  }, [plansList]);

  React.useEffect(() => {
    let filterObject = {
      brokerage_id: brokerageId,
      customer_id: agentId,
    };
    dispatch(resetPlanState());
    dispatch(getPlans(filterObject));
  }, [agentId, brokerageId]);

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

  const onSubmit = (data: FormCustomPackage) => {};

  React.useEffect(() => {
    setSelectedPackageHasParent(selectedPackageHasParent);
  }, [selectedPackageHasParent]);

  const onPackageSelectHandler = (data) => {
    setSelectedPackageHasParent(!!data?.parent_package?.id);
    setSelectedPackageParent(data.parent_package);
    dispatch(getPackageById(data.package_id));
  };

  let tabContent = (
    <Form onSubmit={handleSubmit(onSubmit)} className="form" autoComplete="off">
      <Row className="mb-4 mt-4">
        <Col lg={12} md={12} xs={12}>
          {tabIndex > 0 ? (
            <>
              {luxuryPlans &&
                luxuryPlans.map((plan, index) => {
                  return (
                    <div key={index} className="mb-3 mt-3">
                      <CustomPlanView
                        activePackage={plan}
                        market_id={marketId}
                        onPackageSelect={(data) => onPackageSelectHandler(data)}
                      />
                    </div>
                  );
                })}
            </>
          ) : (
            <>
              {standardPlans &&
                standardPlans.map((plan, index) => {
                  return (
                    <div key={index}>
                      <CustomPlanView
                        activePackage={plan}
                        market_id={marketId}
                        onPackageSelect={(data) => onPackageSelectHandler(data)}
                      />
                    </div>
                  );
                })}
            </>
          )}
        </Col>
      </Row>
    </Form>
  );

  return (
    <div className="rl-custom-form rl-admin-form-bg rl-custom-package">
      {pageDataLoaded ? (
        <Row>
          <div className="custom-form-bg col-12 col-sm-12 col-md-5 col-lg-5">
            <Row>
              <Col md="auto" className="flex_center">
                <h1 className="rl-page-title mb-4">
                  {" "}
                  {Object.keys(activePackage).length === 0
                    ? "Create Custom Packages"
                    : "Edit Custom Package"}
                </h1>
              </Col>
            </Row>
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
                      options={onBehalfTypesOptionsWithoutTC}
                      onChange={(event) => handleOnBehalf(event)}
                    />
                  </Col>
                </Row>

                <Row className="rl-dropdown-content">
                  {(onBehalfOf === "brokerage" || onBehalfOf === "agent") && (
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
                          ...(brokerageId && { brokerageId: brokerageId }),
                          marketId: marketId,
                        }}
                        type="agent"
                        customOnChange={(e) => handleAgentChange(e)}
                      />
                    </Col>
                  )}
                </Row>
              </div>
            )}
          </div>

          {Object.keys(activePackage).length === 0 && (
            <div>
              {brokerageId || agentId ? (
                <div className="mt-2 rl-tab-block">
                  <TabView
                    getTabIndex={setTabIndex}
                    type="admin-package"
                    tabs={[
                      {
                        show: true,
                        label: "standard",
                        children: tabContent,
                      },
                      {
                        show: true,
                        label: "luxury",
                        children: tabContent,
                      },
                    ]}
                  />
                </div>
              ) : (
                <Row className="mt-4">
                  <Col className="col-12 col-sm-12 col-md-5 col-lg-5 text-center">
                    <span className="pricing__tagline__grey rl-info px-0">
                      PLEASE SELECT A BROKERAGE OR AN AGENT TO GET AND CREATE
                      CUSTOM PACKAGES !
                      <br />
                    </span>
                  </Col>
                </Row>
              )}
            </div>
          )}

          {Object.keys(activePackage).length > 0 && (
            <CustomPlanEdit
              market_id={marketId}
              customer_id={agentId}
              brokerage_id={brokerageId}
              hasParent={selectedPackageHasParent}
              parent_package_details={selectedPackageParent}
            />
          )}

          {/* </div> */}
        </Row>
      ) : (
        <Spinner />
      )}
    </div>
  );
};

export default CustomPlan;
