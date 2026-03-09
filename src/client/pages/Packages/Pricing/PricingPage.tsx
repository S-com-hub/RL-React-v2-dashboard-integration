import React, { Dispatch } from "react";
import { useNavigate } from "react-router-dom";
// hook-forms
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { FormPricing, PricingSchema } from "./PricingSchema";
// redux
import { RootState } from "../../../../redux/store";
import { useDispatch, useSelector } from "react-redux";
import {
    addPlanRequestData,
    addPropertyDetail,
    clearCart,
    clearOrder,
    setDiscountData,
    setDistanceCharge,
} from "../../../../redux/order/order.actions";
import { getPlans, setSelectedPlan } from "../../../../redux/plan/plan.actions";
import DiscountCodeService from "../../../../api/discount.service";
import {
    selectLinkSubAccounts,
    selectUser,
} from "../../../../redux/user/user.selectors";
import { getLinkedSubAccountList } from "../../../../redux/user/user.actions";
// modals
import { PlanRequestModel } from "../../../model/PlanRequest";
import { PackageModel } from "../../../../shared/model/Package";
import { LocationInfoObject } from "../../../../shared/model/Location";
// utils
import { groupBy } from "../../../../utils/GroupBy";
import { propTypeOptions } from "../../../../constants/Consts";
import { transformFirstNameAndLastNameToOption } from "../../../../utils/DropdownOptions";
import MarketService from "../../../../api/market.service";
// ui
import TabView from "../../../../shared/components/Tab/TabView";
import { Col, Container, Form, Row } from "react-bootstrap";
import PlacesSearch from "../../../../shared/components/Address/PlacesSearch";
import CustomButton from "../../../../shared/components/Button/CustomButton";
import { FormInputDropdown } from "../../../../shared/components/FormComponents/FormInputDropdown";
import { FormInputText } from "../../../../shared/components/FormComponents/FormInputText";
import { ChevronDoubleRight, X } from "react-bootstrap-icons";
import { ErrorMessage } from "@hookform/error-message";
import { distanceChargePriceModifierDataByAssignee } from "../../../../utils/DiscountFormat";
import { formatNumberWithThousandSeparator } from "../../../../utils/NumberFormat";
import { removeCommas } from "../../../../utils/TextFormat";
import {
    flushMissingInventory,
    getLockboxList,
    getRentalRiderList,
    getRiderList,
    getSignList,
} from "../../../../redux/inst/inst.actions";
import { PaginationModel } from "../../../../shared/model/Pagination";
import { FilterModel } from "../../../../shared/model/FilterModel";
import { getProductList } from "../../../../redux/product/product.actions";
import { PackageCodes, ProductCodes } from "../../../../shared/enums/product-code";
import { clearDataFromLocalStorage } from "../../../../utils/FileReader";
import { setPayingCardId } from "../../../../redux/payment/payment.actions";
import { getFullyBookedDates } from "../../../../redux/order/order.actions";

// import { removeCommas } from "../../../../utils/TextFormat";
interface PricingPageProps {

}

const PricingPage: React.FunctionComponent<PricingPageProps> = ({ }) => {
    // state
    const dispatch: Dispatch<any> = useDispatch();

    let planRequestData: PlanRequestModel = useSelector(
        (state: RootState) => state.order.planRequestData
    );

    const planData: PackageModel[] = useSelector(
        (state: RootState) => state.plan.plans
    );
    const [marketId, setMarketId] = React.useState<number>(null);
    const [address, setAddress] = React.useState<string>('');
    const linkedSubAccountList = useSelector(selectLinkSubAccounts);
    const selectedUser = useSelector(selectUser);
    // navigate
    let navigate = useNavigate();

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
        resolver: yupResolver(PricingSchema),
        mode: "all",
    });

    React.useEffect(() => {
        if (marketId) {
            dispatch(getRentalRiderList(marketId));
        }
    }, [marketId]);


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

    React.useEffect(() => {
        dispatch(getFullyBookedDates());
    }, []);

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

    const w_discount_code = useWatch({
        control,
        name: "discount_code",
    });

    const w_access_prop_type = useWatch({
        control,
        name: "access_prop_type",
    });

    React.useEffect(() => {
        setShowParcelNumber(false);
        setAsterisk("");
        setShowSquare(true);
        // setValue("square_foot", null);
        if (w_access_prop_type) {
            switch (w_access_prop_type) {
                case "condo":
                    setAsterisk("rl-asterisk-input");
                    break;
                case "land":
                    setShowParcelNumber(true);
                    setShowSquare(false);
                    clearErrors("unit");
                    setValue("parcel_number", null);
                    setValue("square_foot", 1500);
                    break;
                default:
                    clearErrors("unit");
            }
        }
    }, [w_access_prop_type]);

    // use-states
    const [standardPlans, setStandardPlans] = React.useState<any>([]);
    const [luxuryPlans, setLuxuryPlans] = React.useState<any>([]);

    const [add, setAdd] = React.useState<LocationInfoObject>();
    const [showAutoComplete, setShowAutocomplete] = React.useState(true);

    const [asterisk, setAsterisk] = React.useState<string>("");

    const [show, setShow] = React.useState<boolean>(false);
    const [showParcelNumber, setShowParcelNumber] = React.useState(false);
    const [showSquare, setShowSquare] = React.useState(true);

    React.useEffect(() => {
        //    dispatch(clearOrder());
        dispatch(clearCart());
        dispatch(setPayingCardId(null));
        clearDataFromLocalStorage('selectedFile');
        dispatch(flushMissingInventory());
        // planRequestData = {};
        // get linked accounts
        if (selectedUser && selectedUser.id) {
            dispatch(getLinkedSubAccountList(selectedUser && selectedUser.id));
            linkedAccountOptions = transformFirstNameAndLastNameToOption(
                linkedSubAccountList && linkedSubAccountList
            );
        }
    }, [selectedUser]);
  
    //  on submit set packages
    React.useEffect(() => {
        if (planData) {
            const groupedPlans = groupBy(planData, "package_type");
            const { Luxury, Standard } = groupedPlans;
            setStandardPlans(Standard);
            setLuxuryPlans(Luxury);
        }
    }, [planData]);

    // set planRequestData back
    React.useEffect(() => {
        if (planRequestData) {
            const {
                property_address,
                access_prop_type,
                city,
                discount_code,
                square_foot,
                state,
                zip_code,
                unit,
            } = planRequestData;
            if (property_address) {
                setShowAutocomplete(false);
                setShow(true);
            }
            setValue("property_address", property_address);
            setValue("state", state);
            setValue("city", city);
            setValue("zip_code", zip_code);
            setValue("access_prop_type", access_prop_type);
            setValue("discount_code", discount_code);
            // setValue("square_foot", removeCommas(square_foot));
            setValue("square_foot", square_foot);
            setValue("unit", unit);
        }
    }, [planRequestData]);


    const updateParentState = (newValue) => {
        setAddress(newValue);
    };

    var updateParentStatee = (newValue) => {
        setShowAutocomplete(newValue);
    };


    const [previousValue, setPreviousValue] = React.useState('');

    React.useEffect(() => {
        if (address !== '') {
            setPreviousValue(address);
            setValue("property_address", previousValue);
        }
    }, [address, updateParentState]);

    const toggleAutocomplete = React.useCallback(() => {
        setShowAutocomplete((v) => !v);
    }, []);


    // setting address on address change
    React.useEffect(() => {
        if (add) {
            clearErrors("city");
            clearErrors("state");
            clearErrors("property_address");
            clearErrors("zip_code");
            // clearErrors("state");
            setValue("property_address", add.address.formattedAddress);
            setValue("state", add.address.state);
            setValue("city", add.address.city);
            setValue("zip_code", add.address.postalCode);
            setValue("lat", add.coordinates.lat);
            setValue("lng", add.coordinates.lng);
        }
    }, [add]);

    const onKeyDown = (e: any) => {
        if (e.target.value.length === 1) {
            if (e.code === "Backspace" || e.code === "Delete") {
                resetField("discount_code");
            }
        }
    };

    let linkedAccountOptions = transformFirstNameAndLastNameToOption(
        linkedSubAccountList && linkedSubAccountList
    );

    linkedAccountOptions.sort((a, b) => a.label.toLowerCase().localeCompare(b.label.toLowerCase()));
    const handleClickALACarte = async () => {
        await dispatch(
            setSelectedPlan({
                id: 0,
                name: "A la carte",
                products: [],
                type: "Ala Carte",
                price: 0,
                save: 0,
                code: PackageCodes.ALA_CARTE,
                time: 0,
            })
        );
        await navigate(
            `/pricing/alacarte?square_foot=${getValues(
                "square_foot"
            )}&zipcode=${getValues("zip_code")}`
        );
    };

    const handleSqftOnChange = (event: any) => {
        setShow(false);
        const limit = 5;
        setValue("square_foot", event.target.value.slice(0, limit));
    };

    const isZipCodeValid = async () => {
        try {
            const zipCodeValue = getValues("zip_code");
            const address = getValues("property_address");
            const state = getValues("state");
            const city = getValues("city");

            if (!zipCodeValue) {
                clearErrors("zip_code");
                return Promise.resolve(false);
            }

            const response = await MarketService.marketValidity(zipCodeValue, address, state, city);
            setMarketId(response.market_id);
            dispatch(
                addPropertyDetail({
                    market: response.markets.name,
                    market_id: response.market_id,
                })
            );
            let formattedResponse =
                distanceChargePriceModifierDataByAssignee(response);
            dispatch(setDistanceCharge(+formattedResponse));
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

    const isDiscountCodeValid = async () => {
        try {
            const discountCodeValue = getValues("discount_code");

            if (!discountCodeValue) {
                clearErrors("discount_code");
                return Promise.resolve(true);
            }

            const response = await DiscountCodeService.discountCodeValidity({
                filterObj: {
                    discount_code: discountCodeValue,
                    zipcode: getValues("zip_code"),
                },
            });

            clearErrors("discount_code");

            if (response.is_common === 0) {
              dispatch(setDiscountData(response.amount ? response.amount : 0));
            }
            return Promise.resolve(true);
        } catch (error) {
            const message =
                (error.response &&
                    error.response.data &&
                    error.response.data.message) ||
                error.message ||
                error.toString();
            setError("discount_code", { type: "custom", message: message });

            return Promise.resolve(false);
        }
    };

    const onSubmit = async (data: FormPricing) => {
        try {
            const updatedAddress = data.property_address.split(',')[0]
            data.property_address=updatedAddress;
            // If all promises are successful and no errors were set
            if ((await isZipCodeValid()) && (await isDiscountCodeValid())) {
                await dispatch(
                    addPlanRequestData({
                        ...data,
                    })
                );
                await dispatch(
                    addPropertyDetail({
                        ...data,
                        square_foot: removeCommas(data.square_foot),
                        lat: getValues("lat"),
                        lng: getValues("lng"),
                    })
                );

                await dispatch(
                    getPlans({
                        ...data,
                        square_foot: removeCommas(data.square_foot),
                    })
                );

                // get all addons
                //if   order on behalf of, get child account info

                const paginationDetails: PaginationModel = {
                    page: 1,
                    limit: 500,
                };
                const filterModel: FilterModel = {
                    filterObj: {
                        squarefoot: removeCommas(data.square_foot),
                        zip_code: data.zip_code,
                        ...(data.discount_code !== null && {
                            discount_code: data.discount_code,
                        }),
                        address: data.property_address,
                        state: data.state,
                        city: data.city,

                    },
                    paginationDetails: paginationDetails,
                };

                dispatch(getProductList(filterModel));
                dispatch(getSignList(data.zip_code));
                dispatch(getRiderList(data.zip_code));
                dispatch(getLockboxList(data.zip_code));
                setShow(true);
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

    return (
        <Container className="pricing rl-pricing-content">
            <div className="rl-pricing-filter-section mb-5 mt-6">
                <Form onSubmit={handleSubmit(onSubmit)}>
                    <Row>
                        <Col
                            className="zip-form form-group rl-dropdown rl-address-dropdown col-sm-3 col-md-3 col-lg-3 col-12">
                            {showAutoComplete ? (
                                <Col xs={12} md={12} className="mb-3 form-group rl-asterisk-input">
                                    <PlacesSearch
                                        getFormattedAddress={setAdd}
                                        updateParentState={updateParentState}
                                        updateParentStatee={updateParentStatee}
                                    />
                                </Col>
                            ) : (
                                <Col xs={12} md={12} className="mb-3 form-group rl-asterisk-input">
                                    <FormInputText
                                        name="property_address"
                                        inputType="pricing"
                                        control={control}
                                        label="Address"
                                        endAdornment={<X />}
                                        endAdornmentOnclick={toggleAutocomplete}
                                        customOnChange={() => setShow(false)}
                                    />
                                </Col>
                            )}
                        </Col>
                        <Col className="zip-form form-group rl-asterisk-input col-sm-2 col-md-2 col-lg-2 col-12">
                            <FormInputText
                                name="city"
                                placeholder="City"
                                control={control}
                                inputType="pricing"
                                customOnChange={() => setShow(false)}
                            />
                        </Col>
                        <Col
                            className={`zip-form col-sm-1 col-md-1 col-lg-1 col-12 rl-unit-input form-group ${asterisk}`}
                        >
                            <FormInputText
                                name="unit"
                                control={control}
                                placeholder="Unit #"
                                inputType="pricing"
                                customOnChange={() => setShow(false)}
                                type="text"
                            />
                        </Col>
                        <Col className="zip-form col-sm-auto col-md-auto col-lg-auto col-12">
                            <FormInputText
                                onKeyDown={onKeyDown}
                                name="state"
                                control={control}
                                placeholder="State"
                                inputType="pricing"
                                customOnChange={() => setShow(false)}
                            />
                        </Col>
                        <Col className="zip-form col-sm col-md col-lg col-12">
                            <FormInputText
                                onKeyDown={onKeyDown}
                                name="zip_code"
                                control={control}
                                placeholder="Zip Code"
                                type="number"
                                customOnChange={() => setShow(false)}
                                inputType="pricing"
                                maxLength={5}
                            />
                        </Col>
                    </Row>
                    <Row className="rl-pricing-input mt-4 mb-4">
                        {linkedSubAccountList && linkedSubAccountList.length > 0 ? (
                            <Col className="zip-form py-0 col-sm-2 col-md-2 col-lg-2 col-12">
                                <div
                                    className="form-group ordering-behalf-dropdown rl-ordering-behalf rl-select-noinput">
                                    <FormInputDropdown
                                        name="prop_on_behalf"
                                        control={control}
                                        label="Order on Behalf of"
                                        options={linkedAccountOptions}
                                        placeholder="Order on Behalf of"
                                        setValue={setValue}
                                        customOnChange={() => setShow(false)}
                                    />
                                </div>
                            </Col>
                        ) : null}
                        <Col className="zip-form py-0 col-sm-2 col-md-2 col-lg-2 col-12">
                            <div className="form-group ordering-behalf-dropdown rl-ordering-behalf rl-select-noinput ">
                                <FormInputDropdown
                                    name="access_prop_type"
                                    control={control}
                                    label="Property Type"
                                    options={propTypeOptions}
                                    placeholder="Property Type"
                                    setValue={setValue}
                                    inputType="pricing"
                                    showEndAdornment={false}
                                    customOnChange={() => setShow(false)}
                                />
                            </div>
                        </Col>
                        {showParcelNumber && (
                            <Col className="zip-form py-0 col-md-auto">
                                <div
                                    className="form-group ordering-behalf-dropdown rl-ordering-behalf rl-select-noinput ">
                                    <FormInputText
                                        name="parcel_number"
                                        control={control}
                                        label=""
                                        placeholder="Parcel Number(s)"
                                        inputType="pricing"
                                        customOnChange={() => setShow(false)}
                                    />
                                </div>
                            </Col>
                        )}
                        {showSquare && (<Col xs={12} className="zip-form sqft-form col-md-auto">
                            <FormInputText
                                name="square_foot"
                                control={control}
                                placeholder="SqFt"
                                onFocus={handleRemoveThousandSeparator}
                                inputType="pricing"
                                customOnChange={handleSqftOnChange}
                                onBlur={handleThousandSeperationChange}
                            />
                        </Col>)}
                        <Col xs={12} className="col-md-auto zip-form">
                            <FormInputText
                                name="discount_code"
                                control={control}
                                placeholder="Discount Code"
                                customOnChange={() => setShow(false)}
                                inputType="pricing"
                                onKeyDown={(e) => onKeyDown(e)}
                            />
                        </Col>
                        <Col className="text-center col-sm col-md col-lg col-3">
                            <Form.Group className="pricing__getPrice rl-see-pricing-btn">
                                <CustomButton
                                    //disabled={Object.values(errors).length > 0}
                                    type="submit"
                                    className="rl-btn-primary rl-pricing-btn"
                                >
                                    See Pricing
                                </CustomButton>
                            </Form.Group>
                        </Col>
                    </Row>

                    <Row>
                        <Col xs={12} className="text-center">
                            <span className="pricing__tagline__grey   rl-info-pricing">
                                {!errors.discount_code && w_discount_code?.length > 0 ? "" : null}
                            </span>
                        </Col>

                        <Col xs={12} className="text-center">
                            <span className="pricing__tagline__grey form-text  rl-info-pricing">
                                {Object.values(errors).length > 0 &&
                                    !errors.discount_code &&
                                    !errors.zip_code
                                    ? `Fill in required boxes in red.`
                                    : null}
                                {errors.zip_code && (
                                    <span className="mx-1">
                                        <ErrorMessage errors={errors} name="zip_code" />
                                    </span>
                                )}

                                <span className="mx-1">
                                    <ErrorMessage errors={errors} name="discount_code" />
                                </span>
                            </span>
                        </Col>
                    </Row>
                </Form>
            </div>

            {Object.values(errors).length === 0 && show && (
                <>
                    <Row className="pricing__custom rl-alacarte">
                        <CustomButton
                            icon={<ChevronDoubleRight />}
                            className="chevron-btn mb-2"
                            onClick={handleClickALACarte}
                        >
                            À La Carte/Build Your Own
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
                            routeFrom={"react"}
                        />
                    </div>
                </>
            )}
        </Container>
    );
};

export default PricingPage;
