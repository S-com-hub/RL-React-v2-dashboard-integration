import React, { Dispatch } from "react";
// hook-forms
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { FormPricing, PricingSchemaWP } from "./PricingSchema";
// redux
import { RootState } from "../../../../redux/store";
import { useDispatch, useSelector } from "react-redux";

// modals
import { PlanRequestModel } from "../../../model/PlanRequest";
import { PackageModel } from "../../../../shared/model/Package";

// utils
import { groupBy } from "../../../../utils/GroupBy";

// ui
import { Col, Container, Form, Row } from "react-bootstrap";
import CustomButton from "../../../../shared/components/Button/CustomButton";
import { FormInputText } from "../../../../shared/components/FormComponents/FormInputText";
import { ChevronDoubleRight } from "react-bootstrap-icons";

import { formatNumberWithThousandSeparator } from "../../../../utils/NumberFormat";
import { removeCommas } from "../../../../utils/TextFormat";

import { PaginationModel } from "../../../../shared/model/Pagination";
import { FilterModel } from "../../../../shared/model/FilterModel";
import { getProductList } from "../../../../redux/product/product.actions";
import TabView from "../../../../shared/components/Tab/TabView";
import { REACT_APP_REDIRECT_URL_SERVICES } from "../../../../config";
import MarketService from "../../../../api/market.service";
import { ErrorMessage } from "@hookform/error-message";
import IframeResizer, { ResizerOptions } from "@iframe-resizer/react";
import { debounce } from "lodash";
import { getPlans } from "../../../../redux/plan/plan.actions";
import { ConstructionOutlined } from "@mui/icons-material";
import Title from "../../../../shared/components/Title/Title";

interface PricingWordpressProps {}

const PricingWordpress: React.FunctionComponent<PricingWordpressProps> = () => {
  const dispatch: Dispatch<any> = useDispatch();
  const planRequestData: PlanRequestModel = useSelector(
    (state: RootState) => state.order.planRequestData
  );

  const planData: PackageModel[] = useSelector(
    (state: RootState) => state.plan.plans
  );

  // hook-forms
  const {
    handleSubmit,
    getValues,
    control,
    setValue,
    resetField,
    setError,
    clearErrors,
    formState: { isValid, errors, touchedFields, isSubmitting },
  } = useForm<FormPricing>({
    resolver: yupResolver(PricingSchemaWP),
    mode: "all",
  });

  // squarefoot length
  const w_square_foot = useWatch({
    control,
    name: "square_foot",
  });

  React.useEffect(() => {
    if (w_square_foot && w_square_foot.toString().length > 0) {
      clearErrors("square_foot");
    }
  }, [w_square_foot]);

  // zip_code length
  const w_zip_code = useWatch({
    control,
    name: "zip_code",
  });

  React.useEffect(() => {
    if (w_zip_code && w_zip_code.toString().length > 0) {
      setValue("zip_code", +w_zip_code.toString().slice(0, 5));
    }
  }, [w_zip_code]);

  // use-states
  const [show, setShow] = React.useState<boolean>(false);
  const [standardPlans, setStandardPlans] = React.useState<any>([]);
  const [luxuryPlans, setLuxuryPlans] = React.useState<any>([]);
  const pricingPageRef = React.useRef(null); // Ref for the entire pricing page content
  const resizerOptions: ResizerOptions = {
    checkOrigin: false,
    license: "false", // Set to 'false' (as a string)
  };

  React.useEffect(() => {
    const sendHeightToParent = () => {
      if (pricingPageRef.current) {
        const height = pricingPageRef.current.offsetHeight;
        window.parent.postMessage({ height }, "*"); 
      }
    };
    const debouncedSendHeight = debounce(sendHeightToParent, 400); 

    debouncedSendHeight();
    window.addEventListener("resize", debouncedSendHeight);

    return () => window.removeEventListener("resize", debouncedSendHeight);
  }, []);

  //  on submit set packages
  React.useEffect(() => {
    if (planData) {
      const groupedPlans = groupBy(planData, "package_type");
      const { Luxury, Standard } = groupedPlans;
      setStandardPlans(Standard);
      setLuxuryPlans(Luxury);
    }
  }, [planData]);

  React.useEffect(() => {
    // Find the element with the class "my-css-class"
    const elementFooter = document.querySelector(
      ".rl-withoutuser-footer"
    ) as HTMLElement;
    const footerWordpress = document.querySelector(
      ".footer_wrap"
    ) as HTMLElement;
    // Check if the element exists before modifying it
    if (elementFooter) {
      // Set the "display" property to "none"
      elementFooter.style.display = "none";
    }
    // Check if the element exists before modifying it
    if (footerWordpress) {
      // Set the "display" property to "none"
      footerWordpress.style.display = "none";
    }
  }, []);

  const isZipCodeValid = async () => {
    try {
      const zipCodeValue = getValues("zip_code");

      if (!zipCodeValue) {
        clearErrors("zip_code");
        return Promise.resolve(false);
      }

      const response = await MarketService.marketValidity(zipCodeValue);

      clearErrors("zip_code");
      return Promise.resolve(true);
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        error.message ||
        error.toString();
      setError("zip_code", { type: "custom", message: message });
      return Promise.resolve(false);
    }
  };
  const onSubmit = async (data: FormPricing) => {
    try {
      console.log(JSON.stringify(data, null, 2));
      if (await isZipCodeValid()) {
        await dispatch(
          getPlans({
            ...data,
            square_foot: removeCommas(data.square_foot),
          })
        );
      //   await dispatch(
      //     addPlanRequestData({
      //         ...data,
      //     })
      // );

        // get all addons

        const paginationDetails: PaginationModel = {
          page: 1,
          limit: 100,
        };
        const filterModel: FilterModel = {
          filterObj: {
            squarefoot: removeCommas(data.square_foot),
            zip_code: data.zip_code,
          },
          paginationDetails: paginationDetails,
        };

        dispatch(getProductList(filterModel));

        setShow(true);
        const sendHeightToParent = () => {
          if (pricingPageRef.current) {
            const height = pricingPageRef.current.offsetHeight;
            window.parent.postMessage({ height }, "*");
          }
        };
  
        setTimeout(sendHeightToParent, 100);
      }
      event.preventDefault();
    } catch (error) {
      // Handle any errors that may occur during the process
      console.error(error);
    }
  };

  const handleThousandSeperationChange = (e: any) => {
    setValue("square_foot", formatNumberWithThousandSeparator(e.target.value));
  };
  const handleRemoveThousandSeparator = (e: any) => {
    setValue("square_foot", removeCommas(e.target.value));
  };

  const handleSqftOnChange = (event: any) => {
    setShow(false);
    const limit = 5;
    setValue("square_foot", event.target.value.slice(0, limit));
  };


  return (
      <Container className="rl-product-pricing" ref={pricingPageRef}>
         <Row>
        <Col className="pricing__title">
          <Title className="pricing__title__header pageTitle">services</Title>
        </Col>
      </Row>

        <Row>
          <Col xs={12} className="text-center">
            <Form
              onSubmit={handleSubmit(onSubmit)}
              style={{ backgroundColor: "#ffffff" }}
            >
              <Form.Group className="pricing__getPrice">
                <Row className="rl-pricing-input mt-4 mb-4">
                  <Col
                    xs={12}
                    md={4}
                    lg={4}
                    className="pricing__getPrice__form-group zip-form col-md-auto px-0"
                  >
                    <div className="rl-pricing-block">
                      <Form.Label className="pricing__getPrice__form-group__label zip-lbl">
                        Zip Code
                      </Form.Label>
                      <FormInputText
                        name="zip_code"
                        control={control}
                        placeholder="Zip Code"
                        type="number"
                        customOnChange={() => setShow(false)}
                        inputType="pricing"
                        maxLength={5}
                      />
                    </div>
                  </Col>
                  <Col
                    xs={12}
                    md={4}
                    lg={4}
                    className="pricing__getPrice__form-group sqft-form col-md-auto px-0"
                  >
                    <div className="rl-pricing-block">
                      <Form.Label className="pricing__getPrice__form-group__label sqft-lbl">
                        SqFt
                      </Form.Label>
                      <FormInputText
                        name="square_foot"
                        control={control}
                        placeholder="SqFt"
                        onFocus={handleRemoveThousandSeparator}
                        inputType="pricing"
                        customOnChange={handleSqftOnChange}
                        onBlur={handleThousandSeperationChange}
                      />
                    </div>
                  </Col>
                  <Col xs={12} md={12} lg={4} className="text-start mb-5">
                    <CustomButton type="submit" className="rl-btn-primary">
                    See Packages
                    </CustomButton>
                  </Col>
                </Row>
              </Form.Group>
              <Row>
                <Col xs={12} className="text-center">
                  <span className="pricing__tagline__grey form-text  rl-info-pricing">
                    {Object.values(errors).length > 0 && !errors.zip_code
                      ? `Fill in required boxes in red.`
                      : null}
                    {errors.zip_code && (
                      <span className="mx-1">
                        <ErrorMessage errors={errors} name="zip_code" />
                      </span>
                    )}
                  </span>
                </Col>
              </Row>
            </Form>
          </Col>
        </Row>

        {Object.values(errors).length === 0 && show && (
          <>
            <Row className="pricing__custom rl-alacarte">
              <CustomButton
                icon={<ChevronDoubleRight />}
                className="chevron-btn mb-2"
                onClick={() => {
                  window.parent.location.href = REACT_APP_REDIRECT_URL_SERVICES;
                }}
              >
               See A-la-carte services
              </CustomButton>
            </Row>
            <div>
              <TabView
                tabs={[
                  {
                    show: true,
                    label: "standard packages",
                    other: standardPlans && standardPlans,
                    pricingParams: {
                      square_foot: getValues("square_foot"),
                      zip_code: getValues("zip_code"),
                      discount_code: getValues("discount_code"),
                    },
                  },
                  {
                    show: true,
                    label: "luxury packages",
                    other: luxuryPlans && luxuryPlans,
                    pricingParams: {
                      square_foot: getValues("square_foot"),
                      zip_code: getValues("zip_code"),
                      discount_code: getValues("discount_code"),
                    },
                  },
                ]}
                routeFrom={"wordpress"}
              />
            </div>
          </>
        )}
      </Container>
  );
};

export default PricingWordpress;
