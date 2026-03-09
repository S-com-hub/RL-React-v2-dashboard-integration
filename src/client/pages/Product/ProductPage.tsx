import React, { Dispatch } from "react";
// hook-forms
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { FormPricing, PricingSchema } from "./ProductPricingSchema";
// redux
import { RootState } from "../../../redux/store";
import { useDispatch, useSelector } from "react-redux";
import { getProductList } from "../../../redux/product/product.actions";
import MarketService from "../../../api/market.service";
// modals
import { AddOnModel } from "../../../shared/model/AddOn";
import { PaginationModel } from "../../../shared/model/Pagination";
import { FilterModel } from "../../../shared/model/FilterModel";
// utils
import { removeCommas } from "../../../utils/TextFormat";
import { formatNumberWithThousandSeparator } from "../../../utils/NumberFormat";
// ui
import CustomButton from "../../../shared/components/Button/CustomButton";
import Title from "../../../shared/components/Title/Title";
import { FormInputText } from "../../../shared/components/FormComponents/FormInputText";
import AccordionComponent from "../../../shared/components/Accordion/Accordion";
import { Container, Row, Col, Form } from "react-bootstrap";
import { ErrorMessage } from "@hookform/error-message";
import { ProductCodes } from "../../../shared/enums/product-code";
import { debounce } from "lodash";

interface ProductPageProps {}

const ProductWordPressPage: React.FunctionComponent<
  ProductPageProps
> = ({}) => {
  // state
  const dispatch: Dispatch<any> = useDispatch();

  const addonsList: AddOnModel[] = useSelector(
    (state: RootState) => state.product.productsList
  );
  const pricingPageRef = React.useRef(null);
  // hook-forms
  const {
    handleSubmit,
    getValues,
    control,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<FormPricing>({
    resolver: yupResolver(PricingSchema),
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

  const [show, setShow] = React.useState<boolean>(false);


  React.useEffect(() => {
    const sendHeightToParent = () => {
      if (pricingPageRef.current) {
        const height = pricingPageRef.current.offsetHeight;
        window.parent.postMessage({ height }, "*");
      }
    };
    const debouncedSendHeight = debounce(sendHeightToParent, 300); 

    debouncedSendHeight();
    window.addEventListener("resize", debouncedSendHeight);

    return () => window.removeEventListener("resize", debouncedSendHeight);
  }, []);
  
  // footer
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

  // get all addons list
  React.useEffect(() => {
    const paginationDetails: PaginationModel = {
      page: 1,
      limit: 100,
    };
    const filterModel: FilterModel = {
      paginationDetails: paginationDetails,
      filterObj: { wordPress: true },
    };
    dispatch(getProductList(filterModel));
  }, []);

  const handleSqftOnChange = (event: any) => {
    setShow(false);
    const limit = 5;
    setValue("square_foot", event.target.value.slice(0, limit));
  };

  const handleThousandSeperationChange = (e: any) => {
    setValue("square_foot", formatNumberWithThousandSeparator(e.target.value));
  };
  const handleRemoveThousandSeparator = (e: any) => {
    setValue("square_foot", removeCommas(e.target.value));
  };

  const isZipCodeValid = async () => {
    try {
      const zipCodeValue = getValues("zip_code");

      if (!zipCodeValue) {
        clearErrors("zip_code");
        return Promise.resolve(false);
      }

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
        setTimeout(() => {
          const sendHeightToParent = () => {
            if (pricingPageRef.current) {
              const height = pricingPageRef.current.offsetHeight;
              window.parent.postMessage({ height }, "*"); 
            }
          };
  
          sendHeightToParent();
        }, 3000); 
      }

      event.preventDefault();
    } catch (error) {
      // Handle any errors that may occur during the process
      console.error(error);
    }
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
          <Form onSubmit={handleSubmit(onSubmit)}  style={{backgroundColor:"#ffffff"}}>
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
                      placeholder="XX-XXX"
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
                      placeholder="1500"
                      onFocus={handleRemoveThousandSeparator}
                      inputType="pricing"
                      customOnChange={handleSqftOnChange}
                      onBlur={handleThousandSeperationChange}
                    />
                  </div>
                </Col>
                <Col xs={12} md={12} lg={4} className="text-start mb-5">
                  <CustomButton
                    type="submit"
                    className="rl-btn-primary"
                  >
                    See Pricing
                  </CustomButton>
                </Col>
              </Row>
              </Form.Group>

              {/* <Row>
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
              </Row> */}
       
          </Form>
        </Col>
      </Row>

      {addonsList &&
        addonsList.map((product) => {
          // if (product) {
          if (product.is_wordpress_visible === 1) {
            return (
              <AccordionComponent
                name={product.name}
                description={product.description}
                showPrice={show}
                more_information={product.more_information}
                code={product.code as ProductCodes}
                id={product.id}
                price={product.price}
                unit={product.unit}
              />
            );
          }
        })}
    </Container>
  );
};

export default ProductWordPressPage;
