import React, { Dispatch, useEffect, useState } from 'react'
import { Alert, Box, Button, Typography } from "@mui/material";
import { addHours, isToday, parseISO, startOfToday } from "date-fns";
import { CustomModal } from '../../../shared/components/Modal/CustomModal';
import { FormProvider, useForm } from 'react-hook-form';
import { Col, Form, Modal, Row } from 'react-bootstrap';
import { FormInputDropdown } from '../../../shared/components/FormComponents/FormInputDropdown';
import FormInputDateMui from '../../../shared/components/FormComponents/FormInputDateMui';
import FormInputTextArea from '../../../shared/components/FormComponents/FormInputTextArea';
import { FormInputRadio } from '../../../shared/components/FormComponents/FormInputRadio';
import { yupResolver } from '@hookform/resolvers/yup';
import { AppointmentSchema } from './AppointmentSchema';
import OrderService from '../../../api/order.service';
import { databaseFormat } from '../../../utils/DateFormat';
import { toast } from 'react-toastify';
import { toTitleCase } from '../../../utils/TitleCase';
import { appointmentConfirmationOptions, dayTimeOptions } from '../../../constants/Consts';
import { getFullyBookedDates } from "../../../redux/order/order.actions";
import { useDispatch } from "react-redux";

interface ManageSchedulingState {
    text1: string;
    text2: string;
    btn_text: string;
    fee_info: string;
    fee_apply: boolean;
    fee_amount: number;
    product_id: number;
    message: any;
    on_hold_payment: boolean;
    showPaymentCard: boolean
}
const initialState: ManageSchedulingState = {
    text1: '',
    text2: '',
    btn_text: '',
    fee_info: '',
    fee_apply: false,
    fee_amount: null,
    product_id: null,
    message: '',
    on_hold_payment: false,
    showPaymentCard: false
}

export default function ManageScheduling({ appt, listing,setPageRefresh }) {
    const [manageScheduling, setManageScheduling] = useState<ManageSchedulingState>(initialState)
    const [modalVisible, setModalVisible] = useState(false);
    const [showReScheduleValid, setShowReScheduleValid] = useState<boolean>(false);
    const [showCancelValid, setShowCancelValid] = useState<boolean>(false);
    const [showHoldValid, setShowHoldValid] = useState<boolean>(false);

    const inventoryOnlyAppointment = () => {
        const services = appt?.appointment_services;
        if (!services || services.length === 0) {
            return false;
        }
        return services.every(service => {
            const productType = service?.product?.product_type?.name;
            return productType === 'Installation' || productType === 'Removal';
        });
    }

    const showTimeSlots = !inventoryOnlyAppointment();

    const dispatch: Dispatch<any> = useDispatch();
    useEffect(() => {
        dispatch(getFullyBookedDates());
    }, []);

    const methods = useForm({
        resolver: yupResolver(AppointmentSchema),
        mode: 'onBlur',
        context: { showReScheduleValid, showTimeSlots }
    });

    const {
        handleSubmit,
        control,
        setValue
    } = methods;

    const todayAt8am = (): Date => {
        return addHours(startOfToday(), 8);
    }
    const getSchedulingDetails = () => {
        const currentTimestamp = Math.floor(Date.now() / 1000);
        const arrival_time_ts = parseInt(appt?.arrival_time_ts);
        const diffInSeconds = arrival_time_ts - currentTimestamp;
        const diffInMinutes = diffInSeconds / 60;

        if (appt?.action === 'On Hold') {
            setManageScheduling(prevState => ({ ...prevState, text1: 'place On Hold', text2: 'On Hold requests', btn_text: 'Place Order on Hold' }));
        } else if (appt?.action === 'Cancel') {
            setManageScheduling(prevState => ({ ...prevState, text1: 'Cancel', text2: 'Cancellations', btn_text: 'Cancel Order' }));
        } else if (appt?.action === 'Rescheduled') {
            setManageScheduling(prevState => ({ ...prevState, text1: 'Reschedule', text2: 'Rescheduling requests', btn_text: 'Reschedule Order' }));
        }

        if (appt.scheduled_date && isToday(parseISO(appt.scheduled_date)) && appt.schedule_status !== 'On Hold') {
            if (diffInMinutes < 60 && diffInMinutes > 1) {
                setManageScheduling(prevState => ({
                    ...prevState,
                    fee_info: ` The appointments you are attempting to ${prevState?.text1} are scheduled for today. ${prevState?.text2} on the same day of appointment(s) are subject to a $40 fee.`,
                    fee_apply: true,
                    fee_amount: 40,
                    product_id: 131,
                }));
            } else if (diffInMinutes > 60 && currentTimestamp > Math.floor(todayAt8am().getTime() / 1000)) {
                setManageScheduling(prevState => ({
                    ...prevState,
                    fee_info: `The appointments you are attempting to ${prevState?.text1} are scheduled for today. ${prevState?.text2} on the same day of appointment(s) are subject to a $25 fee.`,
                }));

                if (appt?.action === 'On Hold') {
                    setManageScheduling(prevState => ({
                        ...prevState,
                        fee_info: 'The appointments you are attempting to place On Hold are scheduled for today. On Hold requests on the same day of appointment(s) are subject to a $25 fee.',
                    }));
                } else if (appt?.action === 'Cancel') {
                    setManageScheduling(prevState => ({
                        ...prevState,
                        fee_info: 'The appointments you are attempting to Cancel are scheduled for today. Cancellations on the same day of appointment(s) are subject to a $25 fee.',
                    }));
                } else if (appt?.action === 'Rescheduled') {
                    setManageScheduling(prevState => ({
                        ...prevState,
                        fee_info: 'The appointment(s) you are attempting to Reschedule are scheduled for today. Rescheduling requests on the same day of appointment(s) are subject to a $25 fee.',
                    }));
                }

                setManageScheduling(prevState => ({
                    ...prevState,
                    fee_apply: true,
                    fee_amount: 25,
                    product_id: 129,
                }));
            }
        }

        if (appt?.action === 'On Hold') {
            setManageScheduling(prevState => ({
                ...prevState,
                message: (
                    <div>
                        Appointments related to this order will be removed from our schedule until you contact us to reschedule.<br />
                        Are you sure you wish to place this order On Hold?<br />
                        {prevState?.fee_info && <Alert severity="info" className='mt-3'>  <Typography variant="h5" >{prevState?.fee_info}</Typography> </Alert>}
                    </div>
                )
            }));
        } else if (appt?.action === 'Cancel') {
            if (manageScheduling?.fee_amount && manageScheduling?.fee_amount > 0) {
                setManageScheduling(prevState => ({
                    ...prevState,
                    message: (
                        <div>
                            This will Cancel all Appointments and Services for this Address. <br />
                            To Cancel part of this order and not the full order, please contact our office.<br />
                            {prevState?.fee_info && <Alert severity="info" className='mt-3'>  <Typography variant="h5" >{prevState?.fee_info}</Typography> </Alert>}
                        </div>
                    )
                }));
            } else {
                setManageScheduling(prevState => ({
                    ...prevState,
                    message: (
                        <div>
                            This will Cancel all Appointments and Services for this Address. <br />
                            To Cancel part of this order and not the full order, please contact our office.<br />
                            {prevState?.fee_info && <Alert severity="info" className='mt-3'>  <Typography variant="h5" >{prevState?.fee_info}</Typography> </Alert>}
                        </div>
                    )
                }));
            }
        }
    }

    useEffect(() => {
        if (
            appt &&
            appt.id !== null || undefined
        ) {
            getSchedulingDetails();
            setModalVisible(true);
        }
    }, [appt]);

    useEffect(() => {
        if (appt.action === 'Rescheduled') {
            setShowHoldValid(false)
            setShowReScheduleValid(true)
            setShowCancelValid(false);
        } else if (appt.action === 'Cancel') {
            setShowCancelValid(true);
            setShowReScheduleValid(false)
            setShowHoldValid(false)
        } else {
            setShowHoldValid(true)
            setShowReScheduleValid(false)
            setShowCancelValid(false);
        }
    }, [appt])

    const closeModal = () => {
        // setShowCancel(false);
        setModalVisible(false);
        // setAddOnPagePopUp(false)
    };
    const processScheduling = (data) => {
        data.appointment_id = appt.id;
        data.action = appt.action;
        data.fee_amount = manageScheduling.fee_amount;
        data.product_id = manageScheduling.product_id;
        data.access_access_date = data.access_access_date ? databaseFormat(data.access_access_date) : data.access_access_date;

        OrderService.manageScheduling(listing.id, data).then((response) => {
            setModalVisible(false);
            if (appt.status === 'On Hold') {
                toast.success(toTitleCase(`This order has been placed On Hold.\n Orders placed on hold can be rescheduled at your convenience.
             Simply return to your dashboard and click \"Scheduling\" on the order you wish to update.\n We will reach out 
             to you for an update if you do not reschedule within 2 weeks.`))
            } else if (appt.status === 'Cancel') {
                toast.success(toTitleCase(' This order has been Cancelled.'));
            } else if (appt.status === 'Rescheduled') {
                toast.success(toTitleCase("Appointment has been successfully rescheduled."))
            }

           setPageRefresh((prev) => !prev);

        }, (error) => {
            const message =
                (error.response &&
                    error.response.data &&
                    error.response.data.message) ||
                error.message ||
                error.toString();
            toast.warning(toTitleCase(`we simply show message of ${listing.address} has been ${appt?.action} was declined.`));
            toast.error(toTitleCase(message));
        })
    }

    return (
        <>
            <CustomModal
                showConfirmCallToAction={true}
                show={modalVisible}
                close={closeModal}
                footer={false}
                header={true}
                headerTitle=" "
                size="xl"
                className="rl-custom-modal"
            >
                <Modal.Body >

                    <FormProvider {...methods}>
                        <Box className="rl-mls-form">
                            <Form onSubmit={handleSubmit(processScheduling)}>
                                {showReScheduleValid && (
                                  <>
                                      <Row>
                                      <Col
                                        md={12}
                                        className="mb-4 rl-calender form-group text-start rl-asterisk-input rl-calender-content"
                                      >
                                          <Alert severity="info" className='mb-4'>
                                              <Typography variant="h5" >
                                                  if wanting to reschedule time on the same day please call the office
                                              </Typography>
                                          </Alert>

                                          {manageScheduling.fee_info && <Alert severity="info" className='mb-4'>
                                              <Typography variant="h5" >
                                                  {manageScheduling.fee_info}
                                              </Typography>
                                          </Alert>
                                          }

                                          <FormInputDateMui
                                            name="access_access_date"
                                            control={control}
                                            label="Desired appointment date"
                                            placeholder={" "}
                                            type="propDetail" />
                                      </Col>
                                  </Row><Row>
                                      <Col md={12} className="rl-select-noinput">
                                          <FormInputDropdown
                                            name="appointment_confirmation"
                                            control={control}
                                            label=" If we cannot honor your 1st or 2nd Choice - Confirm Appointment Via"
                                            options={appointmentConfirmationOptions}
                                            setValue={setValue}
                                            showEndAdornment={false} />
                                      </Col>
                                  </Row><Row>
                                      <Col md={12}>
                                          <FormInputTextArea
                                            name="access_special_instructions"
                                            control={control}
                                            label="Special Instructions? "
                                            maxRows={6}
                                            maxLength={1000}
                                            placeholder="" />
                                      </Col>
                                  </Row>

                                      {showTimeSlots && (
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
                                                <Col className="rl-asterisk-input rl_radioInput_btn">
                                                    <FormInputRadio
                                                      name="access_access_time_choice_1"
                                                      label="Choice 1"
                                                      control={control}
                                                      options={dayTimeOptions} />
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col className="rl-asterisk-input rl_radioInput_btn">
                                                    <FormInputRadio
                                                      name="access_access_time_choice_2"
                                                      label="Choice 2"
                                                      control={control}
                                                      options={dayTimeOptions} />
                                                </Col>
                                            </Row>
                                        </Row>
                                      )}
                                  </>
                                )}

                                {showCancelValid &&
                                    <>

                                        <Typography variant="h5" className='mb-3'>
                                            {manageScheduling.message}
                                        </Typography>
                                    </>
                                }
                                {showHoldValid &&
                                    <Typography variant="h5" className='mb-3'>
                                        {manageScheduling.message}
                                    </Typography>}
                                <Button type="submit" variant="contained" size="large" sx={{ m: 2 }}>
                                    {manageScheduling.btn_text}
                                </Button>
                            </Form>
                        </Box>
                    </FormProvider>

                </Modal.Body>
            </CustomModal>
        </>
    )
}
