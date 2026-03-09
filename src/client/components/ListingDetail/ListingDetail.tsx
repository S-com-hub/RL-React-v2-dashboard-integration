
import { Badge } from '@mui/material';
import React, { Dispatch, forwardRef, useEffect, useState } from 'react'
import { ButtonGroup, Col, Modal, Row, Form, Button } from 'react-bootstrap'
import { humanize } from '../../../utils/TextFormat'
import { shortDate } from '../../../utils/DateFormat'
import CustomButton from '../../../shared/components/Button/CustomButton'
import { PencilFill } from 'react-bootstrap-icons'
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { FormInputDropdown } from '../../../shared/components/FormComponents/FormInputDropdown';
import { yesNoOptions, accessOptions, Occupancy } from '../../../constants/Consts';
import { FormInputText } from '../../../shared/components/FormComponents/FormInputText';
import * as Yup from "yup";
import OrderService from '../../../api/order.service';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { toTitleCase } from '../../../utils/TitleCase';
import { getPhotosList } from '../../../redux/order/order.actions';
import { useDispatch } from 'react-redux';
const validationSchema = Yup.object().shape({
});


interface ListingDetailProps {
    title: string;
    listing: any;
    appointments: any;
}
const AccessMediaAccordion = forwardRef<HTMLDivElement, ListingDetailProps>(({ title, listing, appointments }, ref) => {
    const { id } = useParams();
    let navigate = useNavigate();
    const dispatch: Dispatch<any> = useDispatch();
    
    const [listingDetail, setListing] = React.useState(listing);
    const [listingFrom, setlistingFrom] = React.useState(false);
    const [visibleOccupantInfo, setVisibleOccupant] = React.useState<boolean>(false);
    const [visibleGateCode, setVisibleGateCode] = React.useState<boolean>(listing?.gate_code !== '' ? true : false);
    const [visibleAlarmCode, setVisibleAlarmCode] = React.useState<boolean>(listing?.alarm_code !== '' ? true : false);
    const [accessProperty, setAccessProperty] = React.useState(listing?.access_type);
    const [checkInstalledItems, setCheckInstalledItem] = React.useState<boolean>(false);

    React.useEffect(() => {
        setAccessProperty(listing?.access_type);
        setVisibleGateCode(listing?.gate_code !== '' ? true : false);
        setVisibleAlarmCode(listing?.alarm_code !== '' ? true : false);
    }, [listing]);

    React.useEffect(() => {
        setListing(listing);
    }, [listing]);

    const gateCodeChangeHandler = (e: any) => {
        if (e.target.value === "yes") {
            setVisibleGateCode(true);
        } else {
            setVisibleGateCode(false);
        }
    };

    const accessPropertyChangeHandler = (e: any) => {

        // setValue("send_appointment_confirmation", false);
        setVisibleOccupant(false);
        setAccessProperty(e.target.value);
    };

    const alarmCodeChangeHandler = (e: any) => {
        if (e.target.value === "yes") {
            setVisibleAlarmCode(true);
        } else {
            setVisibleAlarmCode(false);
        }
    }
    const methods = useForm<any>({
        resolver: yupResolver(validationSchema),
    });
    const {
        handleSubmit,
        control,
        setValue,
        getValues,
        formState: { errors },
    } = methods;
    
    const toggleListingForm = (() => {

        setlistingFrom((v) => !v);
    });


    useEffect(() => {
        setValue("bed_number", listing?.bed_number);
        setValue("bath_number", listing?.bath_number);
        setValue("list_price", listing?.list_price);
        setValue("unit_number", listing?.unit_number);
        setValue("access_info", listing?.access_info);
        setValue("access_type", listing?.access_type);
        setValue("gate_code", listing?.gate_code);
        setValue("gate_code_value", listing?.gate_code !== '' ? 'yes' : 'no');
        setValue("alarm_code", listing?.alarm_code);
        setValue("alarm_code_value", listing?.alarm_code !== '' ? 'yes' : 'no');
        setValue("occupancy", listing?.occupancy)
        setValue("contact_email", listing?.contact_email)
        setValue("contact_name", listing?.contact_name)
        setValue("contact_phone", listing?.contact_phone)

    }, [listing])

    const renderMeta = (accessProperty) => {
        switch (accessProperty) {

            case "construction":
                return (
                    <Col className="form-group " md={3}>
                        <FormInputText
                            name="access_info"
                            control={control}
                            label="Lockbox Code"
                        />
                    </Col>
                );

            case "other":
                return (
                    <Col className="form-group" md={3}>
                        <FormInputText
                            name="access_info"
                            control={control}
                            label="Access Info"
                        />
                    </Col>

                );

            case "supra":
                return (
                    <Col className="form-group " md={3}>
                        <FormInputText
                            name="access_info"
                            control={control}
                            setValue={setValue}
                            label="CBS Code"
                        />
                    </Col>
                );
            case "sentry":
                return (
                    <Col className="form-group " md={3}>
                        <FormInputText
                            name="access_info"
                            control={control}
                            label="One Day Code"
                        />
                    </Col>
                );
            default:
                return null;
        }
    };
    const appointmentsServiceCheck = (data) => {
        //exclude removal services
        const regularAppointments = data?.filter((appt) =>
            appt.appointment_services.every(service =>
                !service.service_type?.startsWith("Removal") &&
                service.service_type !== "removal" &&
                service.service_type !== "rl_removal" &&
                service.product?.addon_type_id !== 9
            )
        )

        return regularAppointments.every(item => item.completed_ts);
    }
    let meta = renderMeta(accessProperty);

    const onSubmit = (data) => {
        const { gate_code_value, alarm_code_value, ...dataWithoutGateCodeValue } = data;

        if (gate_code_value === 'no') {
            dataWithoutGateCodeValue.gate_code = '';
        }
        if (alarm_code_value === 'no') {
            dataWithoutGateCodeValue.alarm_code = '';
        }
        if (dataWithoutGateCodeValue.access_type === 'meet_agent' || dataWithoutGateCodeValue.access_type === 'meet_occupant') {
            dataWithoutGateCodeValue.access_info = '';
        }

        OrderService.ListingUpdate(id, dataWithoutGateCodeValue).then(
            (response) => {
                toast.success(toTitleCase('listing updated  successfully'));
                setListing(response?.data?.data)
                dispatch (getPhotosList(id));
                toggleListingForm()
            }, (error) => {
                const message =
                    (error.response &&
                        error.response.data &&
                        error.response.data.message) ||
                    error.message ||
                    error.toString();
                toast.warning(toTitleCase(message));
            }
        )

    }
    const closeListing = () => {
        if (listing?.status === 'closed') {
            toast.warning(toTitleCase('listing status closed  already'));
        } else {
            OrderService.ListingUpdate(id, { status: 'closed', is_website_enabled: 0, is_flyer_enabled: 0 }).then(
                (response) => {
                    toast.success(toTitleCase('listing closed  successfully'));
                    dispatch (getPhotosList(id));
                    setListing(response?.data?.data)
                }, (error) => {
                    const message =
                        (error.response &&
                            error.response.data &&
                            error.response.data.message) ||
                        error.message ||
                        error.toString();
                    toast.warning(toTitleCase(message));
                }
            )
        }
    }

    useEffect(() => {
        const checkInstalledItem = () => {
            OrderService.checkInstalledItem(id).then(
                (response) => {
                    setCheckInstalledItem(response?.data?.data)
                }, (error) => {
                    const message =
                        (error.response &&
                            error.response.data &&
                            error.response.data.message) ||
                        error.message ||
                        error.toString();
                    toast.warning(toTitleCase(message));
                }
            )
        }
        checkInstalledItem();
    }, [id])

    return (
        <div className="accordion mb-3 rocket-ListAccordion add-extra-class" id="accordionExample" ref={ref} >
            <h2 className="accordion-header" id="headingOne">
                <button className="accordion-button btn btn-sm " type="button" style={{ backgroundColor: '#e8f5ff' }}>
                    <span>
                        {title}
                    </span>
                </button>
            </h2>
            <div className="accordion-item">

                <div className={`accordion-collapse`} aria-labelledby="headingOne" data-bs-parent="#accordionExample">
                    <div className="accordion-body">
                        <div className="rl-order-summary ">
                            <Row className="order-summary mb-1 mt-1">
                                <Col md={12}>
                                    <div className="listingtabpanel orderSum-set rl-order-details">
                                        {!listingFrom && (
                                            <Row>

                                                <Col md="10">
                                                    <Row className="padding-xy mb-3">
                                                        <Col md="2">
                                                            <span className="font-greyLabel">PROPERTY ADDRESS</span>
                                                            <br />
                                                            <span className="font-black500">
                                                                  {listingDetail?.address}
                                                               {listingDetail?.unit_number ? `, ${listingDetail.unit_number}` : ""} <br />{listingDetail?.city + ", " + listingDetail?.state + " " + listingDetail?.zip_code}
                                                            </span>
                                                        </Col>

                                                        <Col md="2">
                                                            <span className="font-greyLabel">Occupancy</span> <br />
                                                            <span className="font-black500">
                                                                {humanize(listingDetail?.occupancy)}
                                                            </span>
                                                        </Col>

                                                        <Col md="2">
                                                            <span className="font-greyLabel">PROPERTY TYPE</span> <br />
                                                            <span className="font-black500">
                                                                {humanize(listingDetail?.property_type)}
                                                            </span>
                                                        </Col>

                                                        <Col md="2">
                                                            <span className="font-greyLabel">Community Name
                                                            </span>
                                                            <br />
                                                            <span className="font-black500">{listingDetail?.community_name ? listingDetail?.community_name : "None"}</span>
                                                        </Col>
                                                        <Col md="2">
                                                            <span className="font-greyLabel">SQFT</span>
                                                            <br />
                                                            <span className="font-black500">{listingDetail?.square_footage ? listingDetail?.square_footage : 'None'}</span>
                                                        </Col>


                                                    </Row>

                                                    <Row className="padding-xy mb-3">




                                                        <Col md="2">
                                                            <span className="font-greyLabel">LIST PRICE</span>
                                                            <br />
                                                            <span className="font-black500">{listingDetail?.list_price ? listingDetail?.list_price : '$0'}</span>
                                                        </Col>

                                                        <Col md="2">
                                                            <span className="font-greyLabel">BEDS</span>
                                                            <br />
                                                            <span className="font-black500">{listingDetail?.bed_number ? listingDetail?.bed_number : 'None'}</span>
                                                        </Col>
                                                        <Col md="2">
                                                            <span className="font-greyLabel">BATHS</span>
                                                            <br />
                                                            <span className="font-black500">{listingDetail?.bath_number ? listingDetail?.bath_number : 'None'}</span>
                                                        </Col>

                                                        {listingDetail?.unit_number && (
                                                            <Col md="2">
                                                                <span className="font-greyLabel">UNIT #</span> <br />
                                                                <span className="font-black500">{listingDetail?.unit_number ? listingDetail?.unit_number : 'None'} </span>
                                                            </Col>
                                                        )}

                                                        <Col md="2">
                                                            <span className="font-greyLabel">GATE CODE</span> <br />
                                                            <span className="font-black500">{listingDetail?.gate_code ? listingDetail?.gate_code : 'None'}</span>
                                                        </Col>

                                                    </Row>

                                                    <Row className="padding-xy mb-3">

                                                        <Col md="2">
                                                            <span className="font-greyLabel">Additional Contact</span>
                                                            <br />
                                                            <span className="font-black500">{listingDetail?.contact_selection ? listingDetail?.contact_selection : 'None'}</span>
                                                        </Col>

                                                        <Col md="2">
                                                            <span className="font-greyLabel">Contact Email</span>
                                                            <br />
                                                            <span className="font-black500">{listingDetail?.contact_email ? listingDetail?.contact_email : 'None'}</span>
                                                        </Col>


                                                        <Col md="2">
                                                            <span className="font-greyLabel">Contact Name</span>
                                                            <br />
                                                            <span className="font-black500">{listingDetail?.contact_name ? listingDetail?.contact_name : 'None'}</span>
                                                        </Col>


                                                        <Col md="2">
                                                            <span className="font-greyLabel">Contact Phone</span>
                                                            <br />
                                                            <span className="font-black500">{listingDetail?.contact_phone ? listingDetail?.contact_phone : 'None'}</span>
                                                        </Col>
                                                        <Col md="2">
                                                            <span className="font-greyLabel">ALARM CODE</span> <br />
                                                            <span className="font-black500">{listingDetail?.alarm_code ? listingDetail?.alarm_code : 'None'}</span>
                                                        </Col>
                                                    </Row>


                                                    <Row className="padding-xy mb-3">
                                                        <Col md="12">
                                                            <span className="font-greyLabel">SPECIAL INSTRUCTIONS? </span>
                                                            <br />
                                                            <span className="font-black500">
                                                                {listingDetail?.access_special ? listingDetail?.access_special : ' None'}
                                                            </span>
                                                        </Col>
                                                    </Row>

                                                    <Row className="padding-xy mb-3">

                                                        <Col md="2">
                                                            <span className="font-greyLabel">Preferred Date</span>
                                                            <br />
                                                            <span className="font-black500">
                                                                {listingDetail?.access_date && shortDate(listingDetail?.access_date)}
                                                            </span>
                                                        </Col>
                                                        <Col md="2">
                                                            <span className="font-greyLabel">Choice 1</span>
                                                            <br />
                                                            <span className="font-black500">
                                                                {listingDetail?.access_time}
                                                            </span>
                                                        </Col>

                                                        <Col md="2">
                                                            <span className="font-greyLabel">Choice 2</span>
                                                            <br />
                                                            <span className="font-black500">
                                                                {listingDetail?.access_time}
                                                            </span>
                                                        </Col>
                                                        <Col md="2">
                                                            <span className="font-greyLabel">Access Type </span>
                                                            <br />
                                                            <span className="font-black500">
                                                                {listingDetail?.access_type}
                                                            </span>
                                                        </Col>
                                                        <Col md="2">
                                                            <span className="font-greyLabel">Access Info</span>
                                                            <br />
                                                            <span className="font-black500">
                                                                {listingDetail?.access_info}
                                                            </span>
                                                        </Col>
                                                        <Col md="2">
                                                            <span className="font-greyLabel">Listing Status</span>
                                                            <br />
                                                            <span className="font-black500">
                                                                {listingDetail?.status}
                                                            </span>
                                                        </Col>

                                                    </Row>


                                                </Col>
                                                <Col md="2">
                                                    <div className='userprofile'>
                                                        <img
                                                            src={listing?.cutomer_logo ? `${process.env.REACT_APP_AWS_IMAGE_URL_KEY}${listing?.cutomer_logo}`
                                                                : 'https://rocket-staging.s3.us-west-1.amazonaws.com/20138f450cc809a82889b0c04cead9f9.png'
                                                            }
                                                            alt="General Image"

                                                        />

                                                        <p>

                                                            <AccountCircleIcon />   {listingDetail?.customer_name}
                                                        </p>

                                                        <p>
                                                            <PhoneIcon />    {listingDetail?.customer_phone}
                                                        </p>

                                                        <p>
                                                            <EmailIcon />   {listingDetail?.customer_email}
                                                        </p>
                                                        <ButtonGroup className='listing-detail-btn ' >
                                                            <CustomButton
                                                                icon={<PencilFill />}
                                                                onClick={toggleListingForm}

                                                            >Edit</CustomButton>
                                                        </ButtonGroup>
                                                        {(listingDetail?.status === 'active' && appointmentsServiceCheck(appointments) && checkInstalledItems) && (
                                                            <ButtonGroup className='listing-detail-btn' >
                                                                <CustomButton variant='danger'
                                                                    onClick={closeListing}
                                                                > Close Listing</CustomButton>
                                                            </ButtonGroup>
                                                        )}
                                                    </div>
                                                </Col>

                                            </Row>
                                        )}
                                        {listingFrom && (
                                            <Form onSubmit={handleSubmit(onSubmit)}>
                                                <Row>
                                                    <Col md={3} >
                                                        <FormInputText
                                                            name="list_price"
                                                            control={control}
                                                            label="List Price "
                                                            placeholder="List Price "
                                                        />
                                                    </Col>

                                                    <Col md={3} >
                                                        <FormInputText
                                                            name="bed_number"
                                                            control={control}
                                                            label="Beds"
                                                            placeholder="Beds "
                                                        />
                                                    </Col>
                                                    <Col md={3} >
                                                        <FormInputText
                                                            name="bath_number"
                                                            control={control}
                                                            label="Baths"
                                                            placeholder="Baths "
                                                        />
                                                    </Col>

                                                    <Col md={3} >
                                                        <FormInputText
                                                            name="unit_number"
                                                            control={control}
                                                            label="Unit"
                                                            placeholder="Unit "
                                                        />
                                                    </Col>

                                                    <Col
                                                        md={3}
                                                        className="form-group rl-select-noinput "
                                                    >
                                                        <FormInputDropdown
                                                            name="access_type"
                                                            showEndAdornment={false}
                                                            control={control}
                                                            label="Access Type"
                                                            options={accessOptions}
                                                            // placeholder="How will we access the property? *"
                                                            setValue={setValue}
                                                            customOnChange={(e) => accessPropertyChangeHandler(e)}
                                                        />
                                                    </Col>

                                                    {meta}

                                                    <Col
                                                        md={3}
                                                        mx={12}
                                                        className="form-group rl-select-noinput "
                                                    >
                                                        <FormInputDropdown
                                                            name="gate_code_value"
                                                            showEndAdornment={false}
                                                            control={control}
                                                            label="Gate Code"
                                                            options={yesNoOptions}
                                                            setValue={setValue}
                                                            customOnChange={(e) => gateCodeChangeHandler(e)}
                                                        />
                                                    </Col>

                                                    {visibleGateCode && (
                                                        <Col md={3} className="form-group ">
                                                            <FormInputText
                                                                name="gate_code"
                                                                control={control}
                                                                label="Input Gate Code"
                                                                placeholder="Input Gate Code"
                                                            />
                                                        </Col>
                                                    )}
                                                    <Col
                                                        md={3}
                                                        mx={12}
                                                        className="form-group rl-select-noinput "
                                                    >
                                                        <FormInputDropdown
                                                            name="alarm_code_value"
                                                            showEndAdornment={false}
                                                            control={control}
                                                            label="Alarm Code"
                                                            options={yesNoOptions}
                                                            setValue={setValue}
                                                            customOnChange={(e) => alarmCodeChangeHandler(e)}
                                                        />
                                                    </Col>

                                                    {visibleAlarmCode && (
                                                        <Col md={3} className="mb-3 form-group">
                                                            <FormInputText
                                                                name="alarm_code"
                                                                control={control}
                                                                label="Input Alarm Code"
                                                                placeholder="Input Alarm Code"
                                                            />
                                                        </Col>
                                                    )}

                                                    <Col
                                                        md={3}
                                                        className="form-group rl-select-noinput "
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
                                                        mx={12}
                                                        className="form-group rl-select-noinput "
                                                    >
                                                        <FormInputText
                                                            name="contact_email"
                                                            control={control}
                                                            label="Contact Email"
                                                            placeholder='Contact Email'
                                                        />
                                                    </Col>
                                                    <Col
                                                        md={3}
                                                        mx={12}
                                                        className="form-group rl-select-noinput "
                                                    >
                                                        <FormInputText
                                                            name="contact_phone"
                                                            control={control}
                                                            label="Contact Phone"
                                                            placeholder='Contact Phone'
                                                        />
                                                    </Col>
                                                    <Col
                                                        md={3}
                                                        mx={12}
                                                        className="form-group rl-select-noinput "
                                                    >
                                                        <FormInputText
                                                            name="contact_name"
                                                            control={control}
                                                            label="Contact Name"
                                                            placeholder='Contact Name'
                                                        />
                                                    </Col>
                                                </Row>

                                                <Row>
                                                    <Col md={1} >
                                                        <Button type="submit"  >Save</Button>
                                                    </Col>
                                                    <Col md={1} >
                                                        <Button onClick={toggleListingForm}  >Cancel</Button>
                                                    </Col>
                                                </Row>
                                            </Form>
                                        )}
                                    </div>

                                </Col>

                            </Row>


                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
)
AccessMediaAccordion.defaultProps = {
    title: '',
    listing: [],
};

export default AccessMediaAccordion;


