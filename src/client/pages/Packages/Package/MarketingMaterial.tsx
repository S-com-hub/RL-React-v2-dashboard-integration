import React, { Dispatch } from "react";
import { useNavigate } from "react-router-dom";
// hook-forms
import { FormProvider, useForm, useWatch } from "react-hook-form";
// redux
import { useDispatch, useSelector } from "react-redux";
import {
  removeFromOrder,
  updateMeta,
} from "../../../../redux/order/order.actions";
import { RootState } from "../../../../redux/store";
// utils
import { stopPropagate } from "../../../../utils/Propergation";
import { printOptions } from "../../../../constants/Consts";
// model
import { PlanRequestModel } from "../../../model/PlanRequest";
import { CartItemModel } from "../../../model/CartItem";
import { AddOnModel } from "../../../../shared/model/AddOn";
// ui
import AddonComp from "./AddonComp";
import Slider from "../../../components/Slider/Slider";
import CustomButton from "../../../../shared/components/Button/CustomButton";
import Title from "../../../../shared/components/Title/Title";
import CustomCard from "../../../../shared/components/Card/Card";
import { Col, Form, Row } from "react-bootstrap";
import { FormInputRadio } from "../../../../shared/components/FormComponents/FormInputRadio";
import { FormInputCheckbox } from "../../../../shared/components/FormComponents/FormInputCheckbox";
import { ArrowLeft } from "react-bootstrap-icons";
import { ProductCodes } from "../../../../shared/enums/product-code";

interface MarketingMaterialProps {}

const MarketingMaterial: React.FunctionComponent<
  MarketingMaterialProps
> = () => {
  const addonsList: AddOnModel[] = useSelector(
    (state: RootState) => state.plan.addonsList
  );
  const planRequestData: PlanRequestModel = useSelector(
    (state: RootState) => state.order.planRequestData
  );

  const cart: CartItemModel[] = useSelector(
    (state: RootState) => state.order.cart
  );

  const dispatch: Dispatch<any> = useDispatch();
  const navigate = useNavigate();

  const methods = useForm();
  const { handleSubmit, control, setValue, getValues } = methods;

  // setValue true for items in the cart
  React.useEffect(() => {
    marketingProduct.map((product) => {
      product.sub_product.map((sp) => {
        // setValue(sp.name, false);
        sp.sub_product.map((spp) => {
          setValue(spp.name, false);
        });
      });
    });

    if (cart.length > 0) {
      for (let i = 0; i < cart.length; i++) {
        setValue(cart[i].name, true);
      }
    }

    const cartItem = cart?.find((item) => item.code === ProductCodes.MARKETING_MATERIALS);
    if (cartItem) {
      setValue("print-options", cartItem.meta.print_and_delivery);
    }
  }, [cart]);



  // handle the logic for different product types
  const handleProductOptionChange = (productType, optionName) => {
    const watchValue = useWatch({
      control,
      name: optionName,
    });

    React.useEffect(() => {
      if (watchValue) {
        const productItems = cart.find((item) =>
          item.name.includes(productType)
        );
        if (productItems) {
          dispatch(removeFromOrder(productItems.code));
          setValue(productItems.name, false);
        }
      }
    }, [watchValue]);
  };

  handleProductOptionChange("Banner", "Banner_no_option");
  handleProductOptionChange("Flyer", "Flyer_no_option");
  handleProductOptionChange("Door", "Door Hanger_no_option");
  handleProductOptionChange("Layout", "Single Property Website_no_option");

  const [marketingProduct, setMarketingProduct] = React.useState([]);
  const [visibleItemsNumber, setVisibleItemsNumber] = React.useState(3);

  React.useEffect(() => {
    if (addonsList) {
      const marketing_products =
        addonsList &&
        addonsList.filter((product) => product.code === ProductCodes.MARKETING_MATERIALS);

      setMarketingProduct(marketing_products);
    }
  }, [addonsList]);

  const printOptionChangeHandler = (e: any) => {
    dispatch(
      updateMeta(ProductCodes.MARKETING_MATERIALS, {
        print_and_delivery: e.target.value,
        additionalCost: e.target.value === "no_printing_needed" ? 0 : 50,
      })
    );
  };

  const onSubmit = (data: any) => {
  };

  return (
    <div className="mt-3">
      <div className="rl-unlimited-photo-section">
        <h1 className="pageHeading rl-lg-h">CHOOSE YOUR DESIGNS</h1>
        <FormProvider {...methods}>
          <Form
            onSubmit={stopPropagate(handleSubmit(onSubmit))}
            className="form"
            autoComplete="off"
          >
            {marketingProduct &&
              marketingProduct.length > 0 &&
              marketingProduct.map((product) => {
                return product.sub_product.map((sub_product, index) => {
                  return (
                    <div className="unlimited-photos my-0" key={index}>
                      <div className="rl-photo-h">
                        <Col className="rl-photo-title-h">
                          <Title className="unlimited-title">
                            {"Select " + sub_product.name}
                          </Title>
                          <Row className="rl-title-radio">
                            <Col md={12}>
                              <FormInputCheckbox
                                name={`${sub_product.name}_no_option`}
                                setValue={setValue}
                                control={control}
                                label={sub_product.name + " Not Needed"}
                              />
                            </Col>
                          </Row>
                        </Col>
                      </div>
                      <div className="container">
                        <Slider
                          slides={sub_product && sub_product.sub_product}
                          visibleItemsNumber={visibleItemsNumber}
                        >
                          {(slide: any) => (
                            <Row>
                              <CustomCard
                                key={slide.id}
                                // title={slide.name}
                                image={
                                  slide.product_photos[0] &&
                                  slide.product_photos[0].image_url
                                }
                                type="carouselCard"
                              >
                                <Col
                                  key={index}
                                  className="addons-check-only py-0 px-0 mb-0 rl-addons-check"
                                >
                                  <AddonComp
                                    setValue={setValue}
                                    AddonData={slide}
                                    control={control}
                                    name={slide.name}
                                    type="marketing_material"
                                  />
                                </Col>
                              </CustomCard>
                            </Row>
                          )}
                        </Slider>
                      </div>
                    </div>
                  );
                });
              })}
            <div className="rl-printing-content">
              <Col md={12} className="my-auto">
                <Title className="unlimited-bottom-title mb-4">
                  Printing and Deliver
                </Title>
                <div>
                  <Col className="form-group rl-printing-radio">
                    <FormInputRadio
                      name="print-options"
                      control={control}
                      options={printOptions}
                      defaultValue="no_printing_needed"
                      customOnChange={(e) => printOptionChangeHandler(e)}
                      setValue={setValue}
                    />
                  </Col>
                </div>
              </Col>
            </div>

            <div className="container">
              <Row>
                <Col md={12} className="my-auto">
                  <div className="rl-btn-next">
                    <div className="rl-text-center">
                      <CustomButton
                        type="submit"
                        onClick={() =>
                          navigate(
                            `/pricing/${planRequestData.zip_code}/property-detail`
                          )
                        }
                        className="rl-btn-primary col-md-2 btn btn-primary btn-md next-btn"
                      >
                        Next
                      </CustomButton>
                      <CustomButton
                        className="back-btn px-0"
                        icon={<ArrowLeft />}
                        onClick={() => navigate(-1)}
                      >
                        Go Back
                      </CustomButton>
                    </div>
                  </div>
                </Col>
              </Row>
            </div>
          </Form>
        </FormProvider>
      </div>
    </div>
  );
};

export default MarketingMaterial;
