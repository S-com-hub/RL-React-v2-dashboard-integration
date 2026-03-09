import React, { Dispatch } from "react";
import { useMatch } from "react-router-dom";
// hooks forms
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
// redux
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import {
    addProductCount,
    editProductCount,
    getProductById,
    getProductCountById,
} from "../../../redux/product/product.actions";
import TableSpinner from "../../../shared/components/TableSpinner/TableSpinner";
// utils
import {  serviceTimeOptions } from "../../../constants/Consts";
import {
    transformRangeAndIdToOption,
} from "../../../utils/DropdownOptions";

// models
import { SqftRangeModel } from "../../../shared/model/SqftRange";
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
import { FormServiceCount, ServiceCountSchema } from "./ServiceCountSchema";

interface ServiceVariantProps {
    product_variant_id?: number;
    product_name?: string;
    product_id?: number;
    isEdit?: boolean;
    index?: number;
    onClose?: any;
}

const ServiceCount: React.FunctionComponent<ServiceVariantProps> = ({
    product_variant_id,
    product_id,
    index,
    isEdit,
    onClose,
}) => {
    // store
    const sqftList: SqftRangeModel[] = useSelector(
        (state: RootState) => state.product.sqftList
    );

    const parent_product_name: string = useSelector(
        (state: RootState) => state.product.selectedProduct.name
    );
    const productCountList: AddOnModel = useSelector(
        (state: RootState) => state.product.selectedProductCount
    );
    const dispatch: Dispatch<any> = useDispatch();
    // navigate
    const serviceList = useMatch("/admin/manage-services");

    // hook-forms
    const methods = useForm<FormServiceCount>({
        resolver: yupResolver(ServiceCountSchema),
        context: { index }
    });
    const { handleSubmit, reset, control, setValue, getValues } = methods;

    const w_time_unit = useWatch({ control, name: "time_unit" });

    React.useEffect(() => {
        setSqftRangeVisible(w_time_unit === "sqftRange");
    }, [w_time_unit]);

    //   useStates
    const [pageDataLoaded, setPageDataLoaded] = React.useState<boolean>(false);
    const [sqftTimeOptions, setSqftTimeOptions] = React.useState<any>([]);
    const [sqftRangeVisible, setSqftRangeVisible] =
        React.useState<boolean>(false);
    const [activeProductId, setActiveProductId] =
        React.useState<number>(product_id);
    const setInitialUserState = (getDataFn) => {
        if (isEdit) {
            getDataFn();
        } else {
            setPageDataLoaded(true);
        }
    };

    React.useEffect(() => {
        setInitialUserState(() => {
            dispatch(getProductCountById(+product_variant_id));
        });
    }, []);

    React.useEffect(() => {
        if (isEdit) {
            if (productCountList) {
                const { sqft_range_id, flat_rate, item_max, item_min } = productCountList;
                let unit = "flatRate";

                if (sqft_range_id) {
                    unit = "sqftRange";
                    setValue("square_foot_range_time", sqft_range_id);
                }
                if (flat_rate) {
                    unit = "flatRate";
                }
                setValue("item_max", item_max);
                setValue("item_min", item_min);
                setValue("time_unit", unit);
            }
        }
        setValue("name", parent_product_name);
        setPageDataLoaded(true);
    }, [productCountList]);

    React.useEffect(() => {
        if (!sqftList || !Array.isArray(sqftList)) return;

        const seenIds = new Set();
        const timeOptions = [];

        for (const item of sqftList) {
            if (seenIds.has(item.id)) continue;
            seenIds.add(item.id);
            if (item.type !== 1) timeOptions.push(item);
        }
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
        const { time_unit, item_min, item_max } = data;
        let sqft_range_id: number, flat_rate: number;

        sqft_range_id = time_unit === "sqftRange" ? +data.square_foot_range_time : null;
        flat_rate = time_unit === "flatRate" ? 1 : 0;

        let serviceVariantData: ProductVariantRequestModel = {
            product_id: activeProductId,
            sqft_range_id,
            flat_rate,
            item_min: +item_min,
            item_max: +item_max,
        };
        try {
            if (isEdit) {
                await dispatch(
                    editProductCount(
                        serviceVariantData,
                        productCountList?.id
                    )
                );
                await dispatch(getProductById(+activeProductId));
                toast.success(`Updating ${getValues("name")} count successful!`);
                onClose();
            } else {
                await dispatch(addProductCount(serviceVariantData))
                await dispatch(getProductById(+activeProductId));
                toast.success(`${getValues("name")} count creation successful!`);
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
                    onSubmit={handleSubmit(onSubmit, onError)}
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
                    <Col md="12">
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
                                name="item_max"
                                control={control}
                                label="Item Max"
                                type="number"
                            />
                        </Col>
                        <Col className="form-group rl-asterisk-input">
                            <FormInputText
                                name="item_min"
                                control={control}
                                label="Item Min"
                                type="number"
                            />
                        </Col>
                    </Col>
                    <Row>
                        <Col>
                            <ButtonGroup className="mt-4 mb-4">
                                <CustomButton
                                    type="submit"
                                    className="btn btn-primary mx-2 rl-btn-primary"
                                >
                                    {isEdit ? "Update" : "Create"} Count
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

export default ServiceCount;
