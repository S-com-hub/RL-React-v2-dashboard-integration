import React, { Dispatch, useEffect } from "react";
import { useMatch } from "react-router-dom";
// hooks forms
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  FormServiceVariant,
  ServiceVariantSchema,
} from "./ServiceVariantSchema";
// redux
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import {
  addProductTimeVariant,
  addProductVariant,
  editProductVariant,
  editProductVariantTime,
  getProductById,
} from "../../../redux/product/product.actions";
import TableSpinner from "../../../shared/components/TableSpinner/TableSpinner";
// utils
import { serviceChargeTypesOptions, serviceTimeOptions } from "../../../constants/Consts";
import {
  transformNameAndIdToOption,
  transformRangeAndIdToOption,
} from "../../../utils/DropdownOptions";

// models
import { SqftRangeModel } from "../../../shared/model/SqftRange";
import { MarketModel } from "../../../shared/model/Market";
import { ProductVariantRequestModel } from "../../models/ProductVariantRequest";
import { AddOnModel } from "../../../shared/model/AddOn";
// ui
import { FormInputRadio } from "../../../shared/components/FormComponents/FormInputRadio";
import { FormInputDropdown } from "../../../shared/components/FormComponents/FormInputDropdown";
import { FormInputText } from "../../../shared/components/FormComponents/FormInputText";
import { FormInputAsyncSelect } from "../../../shared/components/FormComponents/FormInputAsyncSelect";
import { ButtonGroup, Col, Form, Row } from "react-bootstrap";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { toast } from "react-toastify";
interface ServiceVariantProps {
  product_variant_id?: number;
  product_name?: string;
  product_id?: number;
  isEdit?: boolean;
  index?: number;
  onClose?: any;
}

const ServiceVariant: React.FunctionComponent<ServiceVariantProps> = ({
  product_variant_id,
  product_id,
  index,
  isEdit,
  onClose,
}) => {
  const marketList: MarketModel[] = useSelector(
    (state: RootState) => state.market.marketList
  );

  const sqftList: SqftRangeModel[] = useSelector(
    (state: RootState) => state.product.sqftList
  );

  const parent_product_name: string = useSelector(
    (state: RootState) => state.product.selectedProduct.name
  );

  const productVariant: AddOnModel = useSelector(
    (state: RootState) => state.product.selectedProductVariant
  );

  const productVariantTime: AddOnModel = useSelector(
    (state: RootState) => state.product.selectedProductVariantTime
  );

  const dispatch: Dispatch<any> = useDispatch();

  // navigate
  const serviceList = useMatch("/admin/manage-services");

  // hook-forms
  const methods = useForm<FormServiceVariant>({
    resolver: yupResolver(ServiceVariantSchema),
    context:{index}
  });
  const { handleSubmit, reset, control, setValue, getValues} = methods;

  // watch
  const w_price_unit = useWatch({ control, name: "price_unit" });
  const w_time_unit = useWatch({ control, name: "time_unit" });

  React.useEffect(() => {
    setSqftRangeVisible(w_price_unit === "sqftRange" || w_time_unit === "sqftRange");
  }, [w_price_unit, w_time_unit]);

  //   useStates
  const [pageDataLoaded, setPageDataLoaded] = React.useState<boolean>(false);
  // market
  const [marketOptions, setMarketOptions] = React.useState<any>([]);
  // square_foot
  const [sqftPriceOptions, setSqftPriceOptions] = React.useState<any>([]);
  const [sqftTimeOptions, setSqftTimeOptions] = React.useState<any>([]);
  const [sqftRangeVisible, setSqftRangeVisible] = React.useState<boolean>(false);
  // active product_id
  const [activeProductId, setActiveProductId] = React.useState<number>(product_id);

  React.useEffect(() => {
    if(isEdit){
      if (index === 0) {
      const productVariantData = productVariant?.product_variant_price[0];
      if (productVariantData) {
        const { squarefoot_id, flat_rate, per_photo, price } = productVariantData;
        let unit = "flatRate";

        if (squarefoot_id) {
          unit = "sqftRange";
          setValue("square_foot_range", squarefoot_id);
        }

        if (flat_rate) {
          unit = "flatRate";
        }

        if (per_photo) {
          unit = "perPhoto";
        }

        setValue("price_unit", unit);
        setValue("price", price);
        setValue("market", productVariant?.market?.id);
      }
    } else {
      const productVariantTimeData = productVariantTime?.product_variant_time[0];
      if (productVariantTimeData) {
        const { squarefoot_id, flat_rate, per_photo, service_time } = productVariantTimeData;
        setValue("time", +service_time);
        let unit = "flatRate";

        if (squarefoot_id) {
          unit = "sqftRange";
          setValue("square_foot_range_time", squarefoot_id);
        }

        if (flat_rate) {
          unit = "flatRate";
        }

        if (per_photo) {
          unit = "perPhoto";
        }

        setValue("time_unit", unit);
      }
    }}
    setValue("name", parent_product_name);
    setPageDataLoaded(true);
  }, [productVariant, productVariantTime]);

  // market dropdown
  React.useEffect(() => {
    if (marketList) {
      const marketOptionsDropDown = transformNameAndIdToOption(marketList);
      setMarketOptions(marketOptionsDropDown);
    }
  }, [marketList]);

  // sqft dropdown options
  React.useEffect(() => {
    if (!sqftList || !Array.isArray(sqftList)) return;

    const seenIds = new Set();
    const priceOptions = [];
    const timeOptions = [];

    for (const item of sqftList) {
      if (seenIds.has(item.id)) continue;
      seenIds.add(item.id);

      if (item.type !== 2) priceOptions.push(item);
      if (item.type !== 1) timeOptions.push(item);
    }

    setSqftPriceOptions(transformRangeAndIdToOption(priceOptions));
    setSqftTimeOptions(transformRangeAndIdToOption(timeOptions));
  }, [sqftList]);

  const dropdownProductChangeHandler = (e: any) => {
    setActiveProductId(e.value);
  };

  const onError = (errors) => {
    console.log("❌ Validation errors:", errors);
  };

  const onSubmit = async (data: any) => {
    toast.dismiss();
    const { price_unit, time_unit, price, time, market } = data;
    let squarefoot_id: number, flat_rate: number, per_photo: number;
    if (index === 0) {
      squarefoot_id = price_unit === "sqftRange" ? +data.square_foot_range : null;
      flat_rate = price_unit === "flatRate" ? 1 : 0;
      per_photo = price_unit === "perPhoto" ? 1 : 0;
    } else {
      squarefoot_id = time_unit === "sqftRange" ? +data.square_foot_range_time : null;
      flat_rate = time_unit === "flatRate" ? 1 : 0;
      per_photo = time_unit === "perPhoto" ? 1 : 0;
    }

    let serviceVariantData: ProductVariantRequestModel = {
      product_id: activeProductId,
      squarefoot_id,
      market_id: +market,
      per_photo,
      service_time: +time,
      price: +price,
      flat_rate,
    };

    try {
      if (isEdit) {
        if (index === 0) {
          await dispatch(
            editProductVariant(
              serviceVariantData,
              productVariant?.product_variant_price[0]?.id
            )
          );
        } else if(index === 1) {
          await dispatch(
            editProductVariantTime(
              serviceVariantData,
              productVariantTime?.product_variant_time[0]?.id
            )
          );
        }
        await dispatch(getProductById(+activeProductId));
        toast.success(`Updating ${getValues("name")} variant successful!`);
        // dispatch(getProductVariantById(+product_variant_id));
        onClose();
      } else {
        if(index === 0) {
        await dispatch(addProductVariant(serviceVariantData));}
        else if(index === 1) {
          await dispatch(addProductTimeVariant(serviceVariantData))
        }
        await dispatch(getProductById(+activeProductId));
        toast.success(`${getValues("name")} variant creation successful!`);
        // dispatch(getProductVariantById(+product_variant_id));
        onClose();
      }
    } catch (error) {
      toast.warning(error, { autoClose: false });
    }
  };

  return (
    <>
      {pageDataLoaded ? (
        <Form
          onSubmit={handleSubmit(onSubmit,onError)}
          className="form"
          autoComplete="off"
        >
          <Row>
            {!serviceList ? (
              <Col className="form-group rl-indicator-dropdown rl-dropdown-content rl-dropdown-option">
                <FormInputText
                  disabled
                  name="name"
                  control={control}
                  label="Service Name"
                />
              </Col>
            ) : (
              <Col className="form-group rl-indicator-dropdown rl-dropdown-content rl-dropdown-option">
                <FormInputAsyncSelect
                  label="Select Service"
                  name="name"
                  control={control}
                  type="product"
                  customOnChange={(e) => dropdownProductChangeHandler(e)}
                />
              </Col>
            )}
          </Row>


          {index === 0 && (
            <Col md="12">
              <Row>
                <Col className="form-group rl-dropdown-content rl-asterisk-input rl-select-noinput">
                  <FormInputDropdown
                      placeholder="Search Market"
                      name="market"
                      label="Search Markets"
                      control={control}
                      options={marketOptions}
                      setValue={setValue}
                      showEndAdornment={false}
                  />
                </Col>
              </Row>

              <Row className="mt-2">
                <Col className="form-group rl-radiobutton-list">
                  <FormInputRadio
                    name="price_unit"
                    control={control}
                    options={serviceChargeTypesOptions}
                  />
                </Col>
              </Row>
              {w_price_unit === "sqftRange" && (
                <FormInputDropdown
                  placeholder="Select Range"
                  name="square_foot_range"
                  label="Select Range"
                  control={control}
                  options={sqftPriceOptions}
                  setValue={setValue}
                />
              )}
              <Col className="form-group rl-asterisk-input">
                <FormInputText
                  name="price"
                  control={control}
                  label="Service Price"
                  type="number"
                />
              </Col>
            </Col>
          )}
          {index === 1 && <Col md="12">
            <Row className="mt-2">
              <Col className="form-group rl-radiobutton-list">
                <FormInputRadio
                  name="time_unit"
                  control={control}
                  options={serviceTimeOptions}
                />
              </Col>
            </Row>
            {w_time_unit === "sqftRange" && (
              <FormInputDropdown
                placeholder="Select Range"
                name="square_foot_range_time"
                label="Select Range"
                control={control}
                options={sqftTimeOptions}
                setValue={setValue}
              />
            )}
            <Col className="form-group rl-asterisk-input">
              <FormInputText
                name="time"
                control={control}
                label="Service Time"
                type="number"
              />
            </Col>
          </Col>}
          <Row>
            <Col>
              <ButtonGroup className="mt-4 mb-4">
                <CustomButton
                  type="submit"
                  className="btn btn-primary mx-2 rl-btn-primary"
                >
                  {isEdit ? "Update" : "Create"} Variant
                </CustomButton>
                <CustomButton
                  className=" btn btn-cancel mx-2 rl-btn-secondary"
                  onClick={onClose}
                >
                  Cancel
                </CustomButton>
              </ButtonGroup>
            </Col>
          </Row>
        </Form>
      ) : (
        <TableSpinner />
      )}
    </>
  );
};

export default ServiceVariant;
