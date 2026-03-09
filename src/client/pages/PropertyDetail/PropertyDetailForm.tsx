import React, { Dispatch, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
// hook forms
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
    FormPropertyDetail,
    PropertyDetailSchema,
} from "./PropertyDetailSchema";
// redux
import { RootState } from "../../../redux/store";
import { useDispatch, useSelector } from "react-redux";
import { addPropertyDetail, addToOrder, getOrderSummarySnapshot, removeFromOrder } from "../../../redux/order/order.actions";
// consts
import {
    accessOptions,
    allMarketingAddons,
    appointmentConfirmationOptions,
    contactType,
    dayTimeOptions,
    rentSaleOptions,
    yesNoOptions,
    postInstallday,
    Occupancy,
    transferKeyOptions,
    transferFromOptions
} from "../../../constants/Consts";
// utils
import { formatPhoneNumber } from "../../../utils/Validations";
import { ProductCodes } from "../../../shared/enums/product-code";
// models
import { PackageModel } from "../../../shared/model/Package";
import { PropertyDetailModel } from "../../model/PropertyDetail";
import { CartItemModel } from "../../model/CartItem";
// ui
import { FormInputCheckbox } from "../../../shared/components/FormComponents/FormInputCheckbox";
import { FormInputText } from "../../../shared/components/FormComponents/FormInputText";
import { FormInputRadio } from "../../../shared/components/FormComponents/FormInputRadio";
import { FormInputTextArea } from "../../../shared/components/FormComponents/FormInputTextArea";
import { FormInputDropdown } from "../../../shared/components/FormComponents/FormInputDropdown";
import CustomButton from "../../../shared/components/Button/CustomButton";
import Title from "../../../shared/components/Title/Title";
import { Col, Form, Modal, Row } from "react-bootstrap";
import { toast } from "react-toastify";
import { ArrowLeft } from "react-bootstrap-icons";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import { PlanRequestModel } from "../../model/PlanRequestModel";
import FormInputDateMui from "../../../shared/components/FormComponents/FormInputDateMui";

interface PropertyDetailProps {
}

const PropertyDetail: React.FunctionComponent<PropertyDetailProps> = () => {
    // state
    const dispatch: Dispatch<any> = useDispatch();

    const propDetails: PropertyDetailModel = useSelector((state: RootState) => state.order.propertyDetail);
    const cart: CartItemModel[] = useSelector((state: RootState) => state.order.cart);
    const selectedPlan: PackageModel = useSelector((state: RootState) => state.plan.selectedPlan);
    const productList: any = useSelector((state: RootState) => state.product.productsList);
    const planReqData: PlanRequestModel = useSelector((state: RootState) => state.order.planRequestData)
    const installItems = useSelector((state: RootState) => state.inst);

    const [installationService, setInstallationService] = useState<Boolean>(false)
    const [showServiceValidation, setShowServiceValidation] = useState<Boolean>(false)
    const [showSpecialService, setShowSpecialService] = useState<Boolean>(false)
    const [mlsShow, setMlsShow] = useState<Boolean>(false)
    const [accessProperty, setAccessProperty] = React.useState("");
    const [visibleGateCode, setVisibleGateCode] = React.useState<boolean>(false);
    const [visibleAlarmCode, setVisibleAlarmCode] = React.useState<boolean>(false);
    const [visibleOccupantInfo, setVisibleOccupant] = React.useState<boolean>(false);
    const [tripFee, setTripFee] = useState<any | undefined>();
    const [keyTransferService, setKeyTransferService] = useState<any>();
    const [accessOptionsUpdated, setAccessOptionsUpdated] = React.useState<any>([]);
    const [postInstall, setPostInstall] = React.useState("");
    const [showRemoveInventoryModal, setShowRemoveInventoryModal] = React.useState<boolean>();
    const [showPostInstallDate, setShowPostInstallDate] = React.useState<boolean>();
    const [sameDay, setSameDay] = React.useState<string | undefined>();
    const [displayKeyTransfer, setDisplayKeyTransfer] = useState<Boolean>(false);

    const checkIfKeyTransfer = (): boolean => {
        if (installItems.lockboxList.length > 0) {
            const lockboxSelected = installItems.lockboxList.some(item => item.quantity > 0);
            if (lockboxSelected) return true;
        }

        if (installItems.missingInventoryList.list.length > 0) {
            const hasLockbox = installItems.missingInventoryList.list.some(item => item.invType === 'lockbox' &&
              !item.description.includes('customer selected continue without')
            );
            if (hasLockbox) return true;
        }

        return false;
    }
    const showKeyTransfer = useMemo(() => {
        return Boolean(displayKeyTransfer) || checkIfKeyTransfer();
    }, [displayKeyTransfer, installItems]); // or use the specific parts used inside checkIfKeyTransfer

    // navigate
    let navigate = useNavigate();
    let location = useLocation();
    const key = location?.state?.key;
    // react-hook-forms
    const methods = useForm<FormPropertyDetail>({
        resolver: yupResolver(PropertyDetailSchema),
        mode: 'onBlur',
        defaultValues: {
            prop_list_price: null,
            prop_beds: null,
            prop_baths: null,
        },
        context: { installationService, showServiceValidation, showSpecialService, mlsShow, showKeyTransfer }
    });
    const {
        handleSubmit,
        control,
        setValue,
        getValues,
        formState: { isValid, errors, touchedFields, isSubmitting },
    } = methods;


    //watch variables
    const w_primary_contact_phone = useWatch({ control, name: "order_only_contact_phone" });

    useEffect(() => {
        const gettripfee = productList.find((product: any) => product.code === "new_trip_fee");
        const keyTransferService = productList.find((product: any) => product?.code === ProductCodes.KEY_TRANSFER);
        setTripFee(gettripfee);
        setKeyTransferService(keyTransferService);

    }, [productList]);

    React.useEffect(() => {
        if (w_primary_contact_phone && w_primary_contact_phone.length > 0) {
            let FPN = formatPhoneNumber(w_primary_contact_phone);
            setValue("order_only_contact_phone", FPN);
        }
    }, [w_primary_contact_phone]);

    const w_occupant_phone = useWatch({ control, name: "occupant_phone" });

    React.useEffect(() => {
        if (w_occupant_phone && w_occupant_phone.length > 0) {
            let FPN = formatPhoneNumber(w_occupant_phone);
            setValue("occupant_phone", FPN);
        }
    }, [w_occupant_phone]);

    const w_contact_occupant = useWatch({ control, name: 'contact_occupant_to_schedule' });
    const w_send_appt_confirm_to_occupant = useWatch({ control, name: 'send_appt_confirm_to_occupant' });
    const keyTransferOther = useWatch({ control, name: 'key_transfer_dropdown' });
    const keyTransferFromOther = useWatch({ control, name: 'key_transfer_from_dropdown' });
    React.useEffect(() => {
        if (w_contact_occupant) {
            if (!getValues('send_appt_confirm_to_occupant')) {
                setValue('send_appt_confirm_to_occupant', true);
            }
        }
    }, [w_contact_occupant]);

    React.useEffect(() => {
        if (w_contact_occupant || w_send_appt_confirm_to_occupant || accessProperty === 'meet_occupant') {
            setVisibleOccupant(true);
        } else {
            setVisibleOccupant(false);
        }
    }); 
    React.useEffect(() => {
       if(keyTransferOther=='Other' || keyTransferOther === "Supra Lockbox"){
        if(keyTransferService){
               const planData: CartItemModel = {
                      name: keyTransferService?.name,
                      id: keyTransferService.id,
                      price: keyTransferService?.price,
                      initialPrice: keyTransferService?.initialPrice,
                      product_variant_id: keyTransferService?.product_variant_id,
                      discount: 0,
                      quantity: 1,
                      sub_products: [],
                      type: keyTransferService?.type,
                      code: keyTransferService?.code,
                      time: keyTransferService?.time ? keyTransferService?.time : 0,
                      distance_charge: keyTransferService?.distance_charge,
                      meta: {},
                    };
                const cartItem = cart?.find((item) => item.code === ProductCodes.KEY_TRANSFER);
                if (!cartItem) dispatch(addToOrder(planData));
        }
        }else{
             if(keyTransferService){
              dispatch(removeFromOrder(keyTransferService.code));   
             }
       }
       dispatch(getOrderSummarySnapshot());
    },[keyTransferOther,keyTransferService]);

    const postInstallDayChangeHandler = (e: any) => {
        const { value } = e.target;
        setPostInstall(value);
        if (value === 'Same Day as Other Services') {
            const cartItem = cart?.find((item) => item.code === 'new_trip_fee');

            if (cartItem) {
                dispatch(removeFromOrder(cartItem.code));
            }
        }

    };

    const toggleInventoryModal = () => {
        setShowRemoveInventoryModal(false)
        setShowPostInstallDate(false)
        setValue("post_install_day", '');

        const cartItem = cart?.find((item) => item.code === 'new_trip_fee');
        if (cartItem) {
            dispatch(removeFromOrder(cartItem.code));
        }
    }

    const toggleInventoryModalContinue = () => {
        setShowRemoveInventoryModal(false)
        setTimeout(() => {
            setShowPostInstallDate(true)
        }, 500)

        const cartItem = cart?.find((item) => item.code === 'new_trip_fee');

        if (!cartItem) {
            dispatch(addToOrder({ ...tripFee, quantity: 1, sub_products: [], meta: {} }));
        }

    }
    
    useEffect(() => {
        setSameDay(getValues('post_install_day'))
        const cartItem = cart?.find((item) => item.code === 'new_trip_fee');

        if (!cartItem) {
            setValue("post_install_day", 'Same Day as Other Services');
            // setValue('post_install_date' ,null);
        } else {
            setValue("post_install_day", 'Different Day')
        }


    }, [getValues('post_install_day'), cart])

    useEffect(() => {
        if (postInstall === 'Different Day') {
            setShowRemoveInventoryModal(true)
        }
    }, [postInstall])


    React.useEffect(() => {
        setAccessOptionsUpdated(accessOptions);
        if (accessOptions && propDetails) {
            switch (propDetails.market) {
                case "Phoenix":
                    setAccessOptionsUpdated(
                        accessOptions.filter((dat) => !dat.value.includes("sentry"))
                    );
                    break;
                case "Denver":
                    setAccessOptionsUpdated(
                        accessOptions.filter((dat) => !dat.value.includes("supra"))
                    );
                    break;
                case "Las Vegas":
                    setAccessOptionsUpdated(
                        accessOptions.filter((dat) => !dat.value.includes("supra"))
                    );
                    break;
                case "Tucson":
                    setAccessOptionsUpdated(
                        accessOptions
                            .filter((dat) => !dat.value.includes("sentry"))
                            .filter((dat) => !dat.value.includes("supra"))
                    );
                    break;
                default:
                    accessOptions;
                    break;
            }
        }
    }, [accessOptions]);

    const accessPropertyChangeHandler = (e: any) => {

        setValue("send_appointment_confirmation", false);
        // setVisibleOccupant(false);
        setAccessProperty(e.target.value);
        if (e.target.value === 'meet_occupant') {
            if (!getValues('send_appt_confirm_to_occupant')) {
                setValue('send_appt_confirm_to_occupant', true);
            }
        }

        setDisplayKeyTransfer(['supra', 'construction', 'sentry'].includes(e.target.value));
    };

    React.useEffect(() => {
        if (Object.keys(propDetails).length > 0) {
            const keysToSet: (keyof typeof propDetails)[] = [
                "mls_entry_option",
                "mls_username",
                "mls_password",
                "mls_type",
                "mls_sale_rent_option",
                "mls_co_lister",
                "mls_description",
                "prop_on_behalf",
                "prop_primary_contact_behalf",
                "direction_description",
                "prop_list_price",
                "prop_beds",
                "prop_baths",
                "access_gate_code",
                "access_appointment",
                "access_alarm_code",
                "access_accessor",
                "access_post_sign_lock",
                "access_special_instructions",
                "appointment_confirmation",
                "access_access_time_choice_1",
                "access_access_time_choice_2",
                "access_alarm_code_dropdown",
                "access_gate_code_dropdown",
                "order_only_contact",
                "post_install_date",
                "post_install_day",
                // "order_only_primary",
                "order_only_contact_name",
                "order_only_contact_email",
                "order_only_contact_phone",
                "order_only_contact_type",
                "send_appointment_confirmation",
                "occupant_name",
                "occupant_phone",
                "lockbox_code",
                "occupant_email",
                "access_cbs_code",
                "access_same_day_code",
                "access_prop_info",
                "access_door_code",
                "occupancy",
                "send_appt_confirm_to_occupant",
                "contact_occupant_to_schedule",
                "key_transfer_dropdown",
                "key_transfer_from_dropdown",
                "key_transfer_other",
                "key_transfer_from_other",
                "key_transfer_instructions"
            ];

            keysToSet.forEach((key) => {
                // Check if the key is a valid form key
                if (key in propDetails) {
                    setValue(key, propDetails[key]);
                }
            });

            // Additional code for special cases

            // MM or MSL  included therefor show price,bath...

            if (
                cart?.some(
                    (cartItem) =>
                        cartItem.code === ProductCodes.MLS_ENTRY ||
                        allMarketingAddons.includes(cartItem.code as ProductCodes)
                )
            ) {
                setValue("mlsAndMMIncluded", true);
            } else {
                setValue("mlsAndMMIncluded", false);
            }

            setValue("access_access_time_choice_1", propDetails.access_access_time_choice_1 ?? "anytime");
            setValue("access_access_time_choice_2", propDetails.access_access_time_choice_2 ?? "anytime");
            if (propDetails.access_access_date) {
                setValue("access_access_date", propDetails.access_access_date);
            }
            if (propDetails.post_install_date) {
                setValue("post_install_date", propDetails.post_install_date);
            }
            if (propDetails.post_install_day) {
                setValue("post_install_day", propDetails.post_install_day);
            }
            if (
                propDetails.access_alarm_code_dropdown &&
                propDetails.access_alarm_code_dropdown === "yes"
            ) {
                setVisibleAlarmCode(true);
            }
            if (
                propDetails.access_gate_code_dropdown &&
                propDetails.access_gate_code_dropdown === "yes"
            ) {
                setVisibleGateCode(true);
            }
            if (propDetails.access_accessor) {
                setAccessProperty(propDetails.access_accessor);
            }
            if (propDetails.send_appointment_confirmation) {
                setVisibleOccupant(propDetails.send_appointment_confirmation);
            }
        }
    }, []);

    const isPrimaryContactPresent = () => {
        if (propDetails.primary_contact_id || getValues("order_only_contact")) {
            return true;
        }
        toast.warning(
            "Please mark one of your contact as primary or add new primary contact ", { autoClose: false }
        );
        return false;
    };

    const onSubmit = async (data: FormPropertyDetail) => {
        toast.dismiss();
        const PropertyData: PropertyDetailModel = {
            ...data,
            access_access_date_unix:
                data.access_access_date && data.access_access_date,
            access_access_date: data.access_access_date
                ? data.access_access_date
                : propDetails.access_access_date,
            prop_list_price: +data.prop_list_price,
            prop_beds: +data.prop_beds,
            prop_baths: +data.prop_baths,
            post_install_date: data.post_install_day === 'Same Day as Other Services' ? null : data.post_install_date,
            key_transfer_service_note:
            data?.key_transfer_dropdown !== 'none'
              ? `Transfer Keys to ${
                  data?.key_transfer_dropdown === 'Other'
                    ? data?.key_transfer_other
                    : data?.key_transfer_dropdown
                }. Transfer from ${
                  data?.key_transfer_from_dropdown === 'Other'
                    ? data?.key_transfer_from_other
                    : data?.key_transfer_from_dropdown
                }. ${
                  data?.access_door_code
                    ? `Code ${data.access_door_code}.`
                    : data?.access_cbs_code
                    ? `CBS Code ${data.access_cbs_code}.`
                    : data?.lockbox_code
                    ? `Lockbox Code ${data.lockbox_code}.`
                    : data?.access_same_day_code
                    ? `Sentry Code ${data.access_same_day_code}.`
                    : ''
                } ${data?.key_transfer_instructions ?? ''}`
              : 'none'
                  };
                  
        // if (await isPrimaryContactPresent()) {
        //
        // }
        dispatch(addPropertyDetail(PropertyData));
       ( key=='yes' )? navigate(`/pricing/summary/${selectedPlan.code}/order-summary`,{state:{key:'yes'}}) :navigate(`/pricing/summary/${selectedPlan.code}/order-summary`) ;
    };
    const onError = errors => {
       console.log("Validation Errors:", errors);
    };
    const handleAddNewContact = (event: any) => {
        setValue("order_only_contact", event.target.checked);
        dispatch(
            addPropertyDetail({
                order_only_contact: event.target.checked,
                // order_only_primary: event.target.checked,
            })
        );
    };

    const alarmCodeChangeHandler = (e: any) => {
        if (e.target.value === "yes") {
            setVisibleAlarmCode(true);
        } else {
            setVisibleAlarmCode(false);
        }
    };
    const gateCodeChangeHandler = (e: any) => {
        if (e.target.value === "yes") {
            setVisibleGateCode(true);
        } else {
            setVisibleGateCode(false);
        }
    };
    const occupantAppointmentConfirmationHandler = (e: any) => {
        setVisibleOccupant(e.target.checked);
        setValue("send_appointment_confirmation", e.target.checked);
    };
    const renderMeta = (accessProperty) => {
        switch (accessProperty) {
            case "construction":
                setValue("access_cbs_code", "");
                setValue("access_same_day_code", "");
                setValue("access_prop_info", "");
                setValue("access_door_code", "");
                return (
                    <Col className="form-group rl-asterisk-input" md={2}>
                        <FormInputText
                            name="lockbox_code"
                            control={control}
                            label="Lockbox Code"
                        />
                    </Col>
                );

            case "other":
                setValue("access_cbs_code", "");
                setValue("access_same_day_code", "");
                setValue("lockbox_code", "");
                setValue("access_door_code", "");
                return (
                    <Col className="form-group rl-asterisk-input" md={2}>
                        <FormInputText
                            name="access_prop_info"
                            control={control}
                            label="Access Info"
                        />
                    </Col>

                );

            case "supra":
                setValue("lockbox_code", "");
                setValue("access_same_day_code", "");
                setValue("access_prop_info", "");
                setValue("access_door_code", "");
                return (
                    <Col className="form-group rl-asterisk-input" md={2}>
                        <FormInputText
                            name="access_cbs_code"
                            control={control}
                            setValue={setValue}
                            label="CBS Code"
                        />
                    </Col>
                );
            case "sentry":
                setValue("lockbox_code", "");
                setValue("access_cbs_code", "");
                setValue("access_prop_info", "");
                setValue("access_door_code", "");
                return (
                    <Col className="form-group rl-asterisk-input" md={2}>
                        <FormInputText
                            name="access_same_day_code"
                            control={control}
                            label="One Day Code"
                        />
                    </Col>
                );
            case "door":
                setValue("lockbox_code", "");
                setValue("access_cbs_code", "");
                setValue("access_prop_info", "");
                return (
                    <Col className="form-group rl-asterisk-input" md={2}>
                        <FormInputText
                            name="access_door_code"
                            control={control}
                            label="Code"
                        />
                    </Col>
                );
            default:
                return null;
        }
    };
    const validProductCodes = [
        ProductCodes.WIND_CHAIN,
        ProductCodes.RENTAL_RIDER,
        ProductCodes.STANDARD_POST,
        ProductCodes.FLYER_BOX_TUBE_RENTAL,
        ProductCodes.H_FRAME_LUX,
        ProductCodes.OVER_THE_WALL,
        ProductCodes.INSTALL_SIGN_ONLY,
        ProductCodes.INSTALL_RIDER_ONLY,
        ProductCodes.INSTALL_LOCKBOX_ONLY,
        ProductCodes.FLYER_TUBE_RENTAL,
    ];

    const installationAndMls = [...validProductCodes,
    ProductCodes.MLS_ENTRY,
    ProductCodes.VIRTUAL_STAGING,
    ProductCodes.VIRTUAL_TWILIGHT,
    ProductCodes.ADVANCED_PHOTO_EDITING,
    ProductCodes.MARKETING_MATERIALS,
    ProductCodes.PRINTED_MARKETING_FLYERS,
    ProductCodes.SINGLE_PROPERTY_WEBSITE,
    ProductCodes.BRANDED_PHOTOS,
    ProductCodes.BRANDED_FLYER_STANDARD,
    ProductCodes.BRANDED_FLYER_MODERN
    ]

    const photography = [
        ProductCodes.UNLIMITED_PHOTOS,
        ProductCodes.VIRTUAL_TWILIGHT,
        ProductCodes.FLOOR_PLAN_2D,
        ProductCodes.VIRTUAL_STAGING,
        ProductCodes.LUXURY_PHOTOS,
        ProductCodes.ADVANCED_PHOTO_EDITING,
        ProductCodes.COMMUNITY_PHOTOS,
        ProductCodes.TWILIGHT_PHOTOS,
        ProductCodes.EXTERIOR_ONLY,

    ]

    const marketing = [
        ProductCodes.BRANDED_FLYER_STANDARD,
        ProductCodes.BRANDED_FLYER_MODERN,
        ProductCodes.SINGLE_PROPERTY_WEBSITE,
        ProductCodes.BRANDED_PHOTOS_MODERN,
        ProductCodes.BRANDED_PHOTOS_STANDARD,
        ProductCodes.VIRTUAL_TOUR,
        ProductCodes.MARKETING_MATERIALS,
        ProductCodes.NEW_PRINTED_FLYER_DELIVER,
        ProductCodes.PICKUP_AT_URL_OFFICE

    ]

    const drone = [
        ProductCodes.DRONE_PROPERTY_PHOTOS,
        ProductCodes.DRONE_PROPERTY_VIDEOS,
        ProductCodes.DRONE_PROPERTY_PHOTOS_W_VIDEO,
        ProductCodes.DRONE_COMMUNITY_PHOTOS,
        ProductCodes.DRONE_COMMUNITY_VIDEOS,
        ProductCodes.DRONE_COMMUNITY_PHOTOS_W_VIDEO
    ]

    const inventoryItemCase = () => {
        const hasValidProductCodes = cart?.some((cartItem: any) => validProductCodes.includes(cartItem?.code));
        const hasPhotographyCodes = cart?.some((cartItem: any) => photography.includes(cartItem?.code));
        const hasMarketingCodes = cart?.some((cartItem: any) => marketing.includes(cartItem?.code));
        const hasDroneCodes = cart?.some((cartItem: any) => drone.includes(cartItem?.code));

        if (hasMarketingCodes && hasPhotographyCodes && hasDroneCodes && !hasValidProductCodes) {
            return false;
        }

        return (hasValidProductCodes && hasMarketingCodes) || (hasValidProductCodes && hasPhotographyCodes) || (hasValidProductCodes && hasDroneCodes);


    };
    const showSpecial = () => {
        const allValid = cart?.every((cartItem: any) =>
            installationAndMls.includes(cartItem?.code)
        );
        const anyInvalid = cart?.some((cartItem: any) =>
            !installationAndMls.includes(cartItem.code)
        );
        const result = !(allValid && !anyInvalid);
        return result;
    };

    useEffect(() => {
        if (showSpecial()) {
            setShowSpecialService(true);
        }
    }, [showSpecial()]);

    const showInstallation = () => {
        const allValid = cart?.every((cartItem: any) =>
            validProductCodes.includes(cartItem?.code)
        );
        const anyInvalid = cart?.some((cartItem: any) =>
            !validProductCodes.includes(cartItem.code)
        );
        const result = !(allValid && !anyInvalid);
        return result;
    };

    useEffect(() => {
        if (showInstallation()) {
            setInstallationService(true);
        }
    }, [showInstallation()]);

    function isValidCartItem(cartItem) {
        const data = (
            cartItem.code !== ProductCodes.MLS_ENTRY &&
            cartItem.code !== ProductCodes.VIRTUAL_STAGING &&
            cartItem.code !== ProductCodes.VIRTUAL_TWILIGHT &&
            cartItem.code !== ProductCodes.ADVANCED_PHOTO_EDITING &&
            cartItem.code !== ProductCodes.VIRTUAL_TOUR &&
            cartItem.code !== ProductCodes.PRINTED_MARKETING_FLYERS &&
            cartItem.code !== ProductCodes.SINGLE_PROPERTY_WEBSITE &&
            cartItem.code !== ProductCodes.BRANDED_PHOTOS &&
            cartItem.code !== ProductCodes.BRANDED_FLYER_STANDARD &&
            cartItem.code !== ProductCodes.BRANDED_FLYER_MODERN &&
            cartItem.code !== ProductCodes.MARKETING_MATERIALS
        );
        return data;

    }

    useEffect(() => {
        if (cart?.some(isValidCartItem)) {

            setShowServiceValidation(true)
        }

    }, [cart?.some(isValidCartItem)])

    const checkMlsShow = () => {
        const result = cart?.some(
            (cartItem) =>
                cartItem.code === ProductCodes.MLS_ENTRY ||
                allMarketingAddons.includes(cartItem.code as ProductCodes)
        );

        return result;
    };



    useEffect(() => {
        if (checkMlsShow()) {

            setMlsShow(true)
        }
    }, [checkMlsShow()])
    let meta = renderMeta(accessProperty);
    return (
        <>
            <div className="rl-property-details">
                <Form onSubmit={handleSubmit(onSubmit,onError)}>
                    <div className="rl-appointment-details">
                        <Title className="bg-title mb-3">Appointment Details</Title>

                        <div className="rl-mls-form">
                            <div className="rl-form-appoinment">
                                {getValues("order_only_contact") && (
                                    <>
                                        <Row>
                                            <Col
                                                md={2}
                                                mx={12}
                                                className="form-group rl-select-noinput rl-asterisk-input"
                                            >
                                                <FormInputDropdown
                                                    name="order_only_contact_type"
                                                    control={control}
                                                    label="Contact Type"
                                                    options={contactType}
                                                    setValue={setValue}
                                                    showEndAdornment={false}
                                                />
                                            </Col>
                                            <Col className="form-group rl-asterisk-input">
                                                <FormInputText
                                                    name="order_only_contact_name"
                                                    control={control}
                                                    label="Contact Name"
                                                />
                                            </Col>
                                            <Col className="form-group rl-asterisk-input">
                                                <FormInputText
                                                    name="order_only_contact_email"
                                                    control={control}
                                                    label="Contact Email"
                                                />
                                            </Col>
                                            <Col className="form-group rl-asterisk-input">
                                                <FormInputText
                                                    name="order_only_contact_phone"
                                                    control={control}
                                                    label="Contact Phone Number #"
                                                    placeholder="(123) 456 - 7890"
                                                />
                                            </Col>
                                        </Row>
                                    </>
                                )}

                                <Row className="mb-3 mt-3">

                                    {
                                        showSpecial() &&
                                        <>
                                            <Col
                                                md={3}
                                                className="form-group rl-select-noinput rl-asterisk-input"
                                            >
                                                <FormInputDropdown
                                                    name="occupancy"
                                                    showEndAdornment={false}
                                                    control={control}
                                                    label="Occupancy"
                                                    options={Occupancy}
                                                    // placeholder="How will we access the property? *"
                                                    setValue={setValue}
                                                />
                                            </Col>

                                            <Col
                                                md={3}
                                                className="form-group rl-select-noinput rl-asterisk-input"
                                            >
                                                <FormInputDropdown
                                                    name="access_accessor"
                                                    showEndAdornment={false}
                                                    control={control}
                                                    label="How will we access the property?"
                                                    options={accessOptionsUpdated}
                                                    // placeholder="How will we access the property? *"
                                                    // setValue={setValue}
                                                    customOnChange={(e) => accessPropertyChangeHandler(e)}
                                                />
                                            </Col>
                                        </>}
                                    {meta}


                                </Row>
                                {(displayKeyTransfer || checkIfKeyTransfer()) && (
                                  <Row className="mb-3 mt-3">
                                      <Col md={4} mx={12} className="rl-asterisk-input rl_radioInput_btn radio-btn-space rl-radio-key-transfer">
                                          <FormInputRadio
                                            name="key_transfer_dropdown"
                                            showEndAdornment={false}
                                            control={control}
                                            options={transferKeyOptions}
                                            setValue={setValue}
                                            label={`Transfer key(s) to-$${keyTransferService?.price}`}
                                            row={true}

                                          />
                                          {keyTransferOther == 'Other' && (
                                            <div className="mt-3 key-transfer-other-input">
                                                <FormInputText
                                                  name="key_transfer_other"
                                                  control={control}
                                                  label="Other"
                                                />
                                            </div>)
                                          }
                                      </Col>
                                      {(getValues("key_transfer_dropdown")!=='none' && getValues("key_transfer_dropdown")!==undefined ) && <Col md={6} mx={12} className="rl-asterisk-input rl_radioInput_btn radio-btn-space rl-radio-key-transfer">
                                          <FormInputRadio
                                            name="key_transfer_from_dropdown"
                                            showEndAdornment={false}
                                            control={control}
                                            options={transferFromOptions}
                                            setValue={setValue}
                                            label="Transfer from"
                                            row ={true}
                                          />
                                          {keyTransferFromOther === "Other" && (
                                            <div className="mt-3 key-transfer-other-input">
                                                <FormInputText
                                                  name="key_transfer_from_other"
                                                  control={control}
                                                  label="Other"
                                                />
                                            </div>
                                          )}
                                      </Col>}
                                  </Row>
                                )}

                                  {(getValues("key_transfer_dropdown")!=='none' && getValues("key_transfer_dropdown")!==undefined )  && <Row>
                                    <Col md={12}>
                                        <FormInputTextArea
                                            name="key_transfer_instructions"
                                            control={control}
                                            label="Key Transfer Instructions? "
                                            maxRows={6}
                                            maxLength={1000}
                                            placeholder="Enter any special instructions for key transfer.Include details about how we should handle keys (how many keys to move,should we leave any keys in the original location, etc.)"
                                        />
                                    </Col>
                                </Row>}
                                <Row className="mb-3 mt-3">
                                    {cart?.some(isValidCartItem) && (
                                        <>
                                            <Col
                                                md={2}
                                                mx={12}
                                                className="rl-asterisk-input rl_radioInput_btn radio-btn-space"

                                            >
                                                <FormInputRadio
                                                    name="access_gate_code_dropdown"
                                                    showEndAdornment={false}
                                                    control={control}
                                                    options={yesNoOptions}
                                                    setValue={setValue}
                                                    label="Gate Code"
                                                    customOnChange={(e) => gateCodeChangeHandler(e)}
                                                    defaultValue={propDetails?.access_gate_code && propDetails.access_gate_code !== 'no' ? 'yes' : 'no'}

                                                />
                                            </Col>



                                            {showSpecial() &&
                                                <Col
                                                    md={2}
                                                    mx={12}
                                                    className="rl-asterisk-input rl_radioInput_btn radio-btn-space"
                                                >
                                                    <FormInputRadio
                                                        name="access_alarm_code_dropdown"
                                                        showEndAdornment={false}
                                                        control={control}
                                                        options={yesNoOptions}
                                                        setValue={setValue}
                                                        label="Alarm Code"
                                                        customOnChange={(e) => alarmCodeChangeHandler(e)}
                                                        defaultValue={propDetails?.access_alarm_code && propDetails.access_alarm_code !== 'no' ? 'yes' : 'no'}
                                                    />

                                                </Col>}


                                        </>)
                                    }
                                    {visibleGateCode && (
                                        <Col md={2} className="form-group rl-asterisk-input">
                                            <FormInputText
                                                name="access_gate_code"
                                                control={control}
                                                label="Input Gate Code"
                                                placeholder="Input Gate Code"
                                            />
                                        </Col>
                                    )}
                                    {visibleAlarmCode &&
                                        getValues("access_alarm_code_dropdown") && (
                                            <Col md={2} className="mb-3 form-group rl-asterisk-input">
                                                {" "}
                                                <FormInputText
                                                    name="access_alarm_code"
                                                    control={control}
                                                    label="Input Alarm Code"
                                                    placeholder="Input Alarm Code"
                                                />
                                            </Col>
                                        )}

                                </Row>

                                {checkMlsShow() && (
                                    <Row className={"mb-3 rl-rent-option"}>
                                        <Col md={2} className="rl-asterisk-input rl_radioInput_btn radio-btn-space">
                                            <FormInputRadio
                                                name="mls_sale_rent_option"
                                                control={control}
                                                options={rentSaleOptions}
                                                // defaultValue={"rent"}
                                                label={"Listing Type"}
                                            />
                                        </Col>

                                        <Col md={2} className="form-group rl-asterisk-input">
                                            <FormInputText
                                                name="prop_list_price"
                                                control={control}
                                                label="List Price"
                                                type="number"
                                                iconPosition="start"
                                            // endAdornment={<CurrencyDollar />}
                                            />
                                        </Col>
                                        <Col md={1} className="form-group rl-asterisk-input">
                                            <FormInputText
                                                name="prop_beds"
                                                control={control}
                                                label="Beds"
                                                type="number"
                                                isDecimal={true}
                                            />
                                        </Col>
                                        <Col md={1} className="form-group rl-asterisk-input">
                                            <FormInputText
                                                name="prop_baths"
                                                control={control}
                                                label="Baths"
                                                type="number"
                                                isDecimal={true}
                                            />
                                        </Col>
                                    </Row>
                                )}


                                <Row>
                                    <Col md={12}>
                                        <FormInputTextArea
                                            name="access_special_instructions"
                                            control={control}
                                            label="Special Instructions? "
                                            maxRows={6}
                                            maxLength={1000}
                                            placeholder="Enter any special features/rooms you want us to shoot. Anything unique we should know about the appoinment (Access, Pets, Special)."
                                        />
                                    </Col>
                                </Row>

                                {cart?.some(isValidCartItem) && (
                                    <Row>
                                        <Col className={'col-md-3'}>
                                            <FormInputCheckbox
                                                name={"contact_occupant_to_schedule"}
                                                label={'Contact Occupant to Schedule Appointment'}
                                                control={control}
                                                removeCheckboxStartPadding={true}
                                            />
                                        </Col>
                                        <Col className={'col-md-4'}>
                                            <FormInputCheckbox
                                                name={"send_appt_confirm_to_occupant"}
                                                label={'Send Appointment Confirmation to Occupant by Email & SMS'}
                                                control={control}
                                                removeCheckboxStartPadding={true}
                                            />
                                        </Col>

                                        {visibleOccupantInfo && (
                                            <Row>
                                                <Col className="form-group rl-asterisk-input" md={2}>
                                                    <FormInputText
                                                        name="occupant_name"
                                                        control={control}
                                                        label="Occupant Name"
                                                    />
                                                </Col>
                                                <Col className="form-group rl-asterisk-input" md={2}>
                                                    {" "}
                                                    <FormInputText
                                                        name="occupant_email"
                                                        control={control}
                                                        label="Occupant Email"
                                                    />
                                                </Col>
                                                <Col className="form-group rl-asterisk-input" md={2}>
                                                    {" "}
                                                    <FormInputText
                                                        name="occupant_phone"
                                                        control={control}
                                                        label="Occupant Phone"
                                                        placeholder="(123) 456 - 7890"
                                                    />
                                                </Col>
                                            </Row>
                                        )}
                                    </Row>
                                )}

                                <Row>
                                    {cart?.some(isValidCartItem) && (
                                        <Col
                                            md={3}
                                            className="mb-4 rl-calender form-group rl-asterisk-input rl-calender-content"
                                        >

                                            <FormInputDateMui

                                                name="access_access_date"
                                                control={control}
                                                label="Desired appointment date"
                                                placeholder={" "}
                                                type="propDetail"
                                            />
                                        </Col>
                                    )}


                                </Row>
                                <Row>
                                    {
                                        inventoryItemCase()
                                        && (
                                            <Col
                                                md={3}
                                                className="form-group rl-select-noinput "
                                            >

                                                <FormInputDropdown
                                                    name="post_install_day"
                                                    showEndAdornment={false}
                                                    control={control}
                                                    label="Inventory Install Day"
                                                    options={postInstallday}
                                                    placeholder=""
                                                    setValue={setValue}
                                                    customOnChange={(e: any) => postInstallDayChangeHandler(e)}
                                                />
                                            </Col>
                                        )}
                                    {((showPostInstallDate && postInstall === 'Different Day' || sameDay === 'Different Day') && inventoryItemCase()) && (
                                        <Col md={3}
                                            className="mb-4 rl-calender form-group rl-asterisk-input rl-calender-content">

                                            <FormInputDateMui
                                                name="post_install_date"
                                                control={control}
                                                label="Post Install Date"
                                                placeholder={" "}
                                                type="propDetail"
                                            />
                                        </Col>
                                    )}
                                </Row>


                                <CustomModal
                                    showConfirmCallToAction={true}
                                    show={showRemoveInventoryModal}
                                    close={showRemoveInventoryModal}
                                    size="md"
                                    className="rl-custom-modal"
                                    onHide={() => {
                                        setShowPostInstallDate(true);
                                    }}
                                >
                                    <Modal.Body className="reset-password">

                                        <Form

                                        >
                                            <h1 className="rl-title-content rl-remove-content">Installing inventory on a
                                                different day will incur a ${tripFee?.price} trip fee.
                                                Would you like to
                                                continue selecting a different day for post install?</h1>

                                            <h4>All inventory items will be scheduled for your selected post install
                                                date unless stated otherwise in special instructions.</h4>

                                            <Row>
                                                <Col className="mb-4 mt-4 rl-modal-btn">
                                                    <CustomButton className="mx-2 rl-btn-primary"
                                                        onClick={toggleInventoryModalContinue}
                                                    >
                                                        Continue
                                                    </CustomButton>
                                                    <CustomButton
                                                        className="mx-2 rl-btn-secondary"
                                                        onClick={toggleInventoryModal}
                                                    >
                                                        Cancel
                                                    </CustomButton>
                                                </Col>
                                            </Row>
                                        </Form>
                                    </Modal.Body>
                                </CustomModal>


                                {cart?.some(isValidCartItem) && (
                                    <Row className="desire-legend rl-time-content mt-0 ">
                                        <Row className="mb-3">
                                            <span className="rl-primary-contact">
                                                Desired Appointment Time &nbsp;
                                                <span className="prm-contact-text text-muted">
                                                    Dusk means 1 hour before sunset
                                                </span>
                                            </span>
                                        </Row>

                                        <Row>
                                            <Col className="rl-asterisk-input rl_radioInput_btn radio-btn-space">
                                                <FormInputRadio
                                                    name="access_access_time_choice_1"
                                                    label="Choice 1"
                                                    control={control}
                                                    options={dayTimeOptions}
                                                    disabled={cart.some(
                                                        (item) => item.code === ProductCodes.TWILIGHT_PHOTOS
                                                    )}
                                                />
                                            </Col>
                                        </Row>
                                        <Row>
                                            <Col className="rl-asterisk-input rl_radioInput_btn radio-btn-space">
                                                <FormInputRadio
                                                    name="access_access_time_choice_2"
                                                    label="Choice 2"
                                                    control={control}
                                                    options={dayTimeOptions}
                                                    disabled={cart.some(
                                                        (item) => item.code === ProductCodes.TWILIGHT_PHOTOS
                                                    )}
                                                />
                                            </Col>
                                        </Row>
                                    </Row>
                                )}
                                {cart?.some(isValidCartItem) &&
                                    <Row>
                                        <Col md={5} className="rl-select-noinput">
                                            <FormInputDropdown
                                                name="appointment_confirmation"
                                                control={control}
                                                label=" If we cannot honor your 1st or 2nd Choice - Confirm Appointment Via"
                                                options={appointmentConfirmationOptions}
                                                setValue={setValue}
                                                showEndAdornment={false}
                                            />
                                        </Col>
                                    </Row>}
                            </div>
                        </div>
                    </div>

                    <div className="rl-mls-btn">
                        <div className="mt-5">
                            <CustomButton
                                type="submit"
                                className="rl-btn-primary col-md-2 btn btn-primary btn-md next-btn"
                            >
                                Next
                            </CustomButton>
                            <CustomButton
                                className="back-btn"
                                icon={<ArrowLeft />}
                                onClick={() => {
                                    key == 'yes' ? navigate(`/pricing/${selectedPlan.code}?square_foot=${planReqData.square_foot}&zipcode=${planReqData.zip_code}`, { state: { key: 'yes' } }) :
                                    navigate(`/pricing/${selectedPlan.code}?square_foot=${planReqData.square_foot}&zipcode=${planReqData.zip_code}`)
                                }}
                            >
                                Go Back
                            </CustomButton>
                        </div>
                    </div>
                </Form>
            </div>
        </>
    );
};


export default PropertyDetail;
