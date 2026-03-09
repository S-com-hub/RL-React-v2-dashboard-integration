import React, { Dispatch, forwardRef, useEffect, useState } from 'react'
import { styled } from '@mui/material/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import { Alert, Box, Button, Card, CardContent, Stack, Typography } from '@mui/material';
import { Col, Row, Modal, Form } from 'react-bootstrap';
import { CustomModal } from '../../../shared/components/Modal/CustomModal';
import RemoveInventory from '../RemoveInventory/RemoveInventory';
import { niceDate, convertTo12HourFormat, dataFormate, niceDateSimple, databaseFormat, shouldHideButton } from '../../../utils/DateFormat';
import { firstName, niceName } from '../../../utils/Split';
import { ImageUrls } from '../../../shared/enums/image-urls';
import { addHours, isAfter, isToday, parseISO, startOfToday } from 'date-fns';
import OrderService from '../../../api/order.service';
import { toast } from 'react-toastify';
import { toTitleCase } from '../../../utils/TitleCase';
import {
  AppointmentSchema,
} from "./AppointmentSchema";
import { FormProvider, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import FormInputDateMui from '../../../shared/components/FormComponents/FormInputDateMui';
import { FormInputDropdown } from '../../../shared/components/FormComponents/FormInputDropdown';
import { appointmentConfirmationOptions, dayTimeOptions, productsServiceIds } from '../../../constants/Consts';
import { FormInputRadio } from '../../../shared/components/FormComponents/FormInputRadio';
import { FormInputTextArea } from '../../../shared/components/FormComponents/FormInputTextArea';
import { addToOrder, clearOrder, getAppointmentDetail, getFullyBookedDates } from "../../../redux/order/order.actions";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from 'react-router-dom';
import { RootState } from '../../../redux/store';
import { CartItemModel } from '../../model/CartItem';
import { usePropertyOperations } from '../../../hooks/usePropertyOperations';


const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: theme.palette.common.white,
    color: theme.palette.common.black,
    fontSize: 18,
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 14,
  },
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  '&:nth-of-type(odd)': {
    backgroundColor: theme.palette.action.hover,
  },
  // hide last border
  '&:last-child td, &:last-child th': {
    border: 0,
  },
}));
interface Appointments {
  title: string;
  listingId: string;
  appointments: any[];
  instruction: any;
  setDataFetched: any;
  listing: any,
  productLists: any

}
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
interface ApptDetails {
  ETA: string | null;
  appointment_id: number | null;
  schedule_status: string;
  scheduled_date: string | null;
  scheduled_time: string;
  status: string;
}
interface AppointmentServiceStatus {
  id: number;
  appointment_service_id: number;
  status: string;
  note?: string | null;
  added_by_admin_id?: number | null;
  added_datetime?: string;
  end_datetime?: string | null;
  is_problem?: number;
  problem_handled_by_admin_id?: number | null;
  problem_handled_datetime?: string | null;
}

interface AppointmentServiceData {
  cancelled_ts: number | null;
  arrived_ts: number | null;
  appointmentServiceStatuses: AppointmentServiceStatus[];
}

const Appointments = forwardRef<HTMLDivElement, Appointments>(({ title, appointments, listingId, instruction, setDataFetched, listing, productLists }, ref) => {
  const { addPropertyData, addPlanRequestedData, setAlaPlan } = usePropertyOperations();

  const aaptInitialData: ApptDetails = {
    ETA: null,
    appointment_id: null,
    schedule_status: '',
    scheduled_date: null,
    scheduled_time: '',
    status: '',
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
  const fullyBookedDates = useSelector((state: RootState) => state.order.fullyBookedDates);
  const cart: CartItemModel[] = useSelector((state: RootState) => state.order.cart);

  const [manageScheduling, setManageScheduling] = useState<ManageSchedulingState>(initialState)
  const [apptDetails, setApptDetails] = useState<ApptDetails>(aaptInitialData);
  const [showCancel, setShowCancel] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [showCarousel, setShowCarousel] = React.useState(false);
  const [ViewMedia, setViewMedia] = useState<any>(null);
  const [showRemoveInventoryModal, setShowRemoveInventoryModal] = React.useState(false);
  const [showReScheduleValid, setShowReScheduleValid] = useState<boolean>(false);
  const [showCancelValid, setShowCancelValid] = useState<boolean>(false);
  const [showHoldValid, setShowHoldValid] = useState<boolean>(false);
  const [addOnPagePopUp, setAddOnPagePopUp] = useState<boolean>(false);

  const methods = useForm({
    resolver: yupResolver(AppointmentSchema),
    mode: 'onBlur',
    context: { showReScheduleValid }
  });

  const {
    handleSubmit,
    control,
    setValue
  } = methods;

  const dispatch: Dispatch<any> = useDispatch();
  const navigate = useNavigate()
  useEffect(() => {
    dispatch(getFullyBookedDates());
  }, [])
  const handleCloseModal = () => {
    setShowCarousel(false);
  };

  const toggleRemoveInventoryModal = () => {
    setShowRemoveInventoryModal((v) => !v);

  }

  function getImageUrl(type: string | number) {
    return ImageUrls[type] || ImageUrls.regular;
  }

  const showImage = (row) => {
    setViewMedia(row);
    setShowCarousel(true)
  }
  const getAppointStatus = (data: AppointmentServiceData) => {
    let statusDescription = "Pending Arrival";
    // if (data?.completed_ts) {
    //   return statusDescription = 'Service Completed on ' + dataFormate(data?.completed_ts);
    // } else if (data?.removed_ts) {
    //   return statusDescription = 'Service Removed on ' + dataFormate(data?.removed_ts);
    // } else if (data?.cancelled_ts) {
    //   return statusDescription = 'Appointment Cancelled on ' + dataFormate(data?.cancelled_ts);
    // }
    // else if(data?.incomplete_ts && !data?.resolved_ts){
    //    return statusDescription = 'Incomplete - ' + data?.incomplete_note
    // }
    // else if (data?.arrived_ts) {
    //   return statusDescription = 'Arrived on ' + dataFormate(data?.arrived_ts);
    // }
    // else {
    //   return statusDescription = 'Pending Arrival';
    // }
    const activeStatus = data?.appointmentServiceStatuses?.find(
      (s) => s.end_datetime == null
    );

    if (activeStatus) {
      switch (activeStatus.status) {
        case "complete":
          return "Completed on " + dataFormate(activeStatus.added_datetime);
        case "removed":
          return "Service Removed on " + dataFormate(activeStatus.added_datetime);
        case "incomplete":
          return "Incompleted on " + dataFormate(activeStatus.added_datetime);
        case "partial_complete":
          return "Partially completed on " + dataFormate(activeStatus.added_datetime);
        default:
          statusDescription = "Pending Arrival";
      }
    }

    if (data.cancelled_ts) {
      return "Appointment Cancelled on " + dataFormate(data.cancelled_ts);
    }

    if (data.arrived_ts) {
      return "Arrived on " + dataFormate(data.arrived_ts);
    }
    return statusDescription;
  };
const getServiceNote = (data: AppointmentServiceData) => {
  const activeStatus = data?.appointmentServiceStatuses?.find(
    (s) => s.end_datetime == null
  );
  if (!activeStatus) return "";
  if (activeStatus.status === "incomplete") {
    return activeStatus.note || "";
  }
  if (activeStatus.status === "partial_complete") {
    return activeStatus.note || "";
  }
  return "";
};

  const hasInstallServices = () => {
    return appointments.some((appt) => {
      return appt.appointment_services.some((service) => {
        return service?.service_type === 'installation' || service?.service_type === 'rl_install' || service?.service_type?.endsWith('install') || service?.product?.addon_type_id === 6
      });
    });
  }

  const getOnHoldOrCancelAppointmentDetails = (): ApptDetails => {
    const reorderedAppointments = [...appointments].sort((a, b) => a.ETA - b.ETA)
      .filter((appt) => !appt.completed_ts);
    return reorderedAppointments[0];
  }

  const showSchedulingButtons = (data = null) => {
    let lastItem;
    if (data) {
      lastItem = data;
    } else {
      const reorderedAppointments = [...appointments].sort((a, b) => a.ETA - b.ETA)
        .filter((appt) => !appt.completed_ts);
      lastItem = reorderedAppointments[reorderedAppointments.length - 1];
    }
    const today = new Date();

    if (lastItem && lastItem.scheduled_date) {
      return isAfter(parseISO(lastItem.scheduled_date), today) || isToday(parseISO(lastItem.scheduled_date));
    } else {
      return false;
    }
  }

  const todayAt8am = (): Date => {
    return addHours(startOfToday(), 8);
  };

  const getSchedulingDetails = () => {
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const arrival_time_ts = parseInt(apptDetails?.ETA);
    const diffInSeconds = arrival_time_ts - currentTimestamp;
    const diffInMinutes = diffInSeconds / 60;

    if (apptDetails?.status === 'On Hold') {
      setManageScheduling(prevState => ({ ...prevState, text1: 'place On Hold', text2: 'On Hold requests', btn_text: 'Place Order on Hold' }));
    } else if (apptDetails?.status === 'Cancel') {
      setManageScheduling(prevState => ({ ...prevState, text1: 'Cancel', text2: 'Cancellations', btn_text: 'Cancel Order' }));
    } else if (apptDetails?.status === 'Rescheduled') {
      setManageScheduling(prevState => ({ ...prevState, text1: 'Reschedule', text2: 'Rescheduling requests', btn_text: 'Reschedule Order' }));
    }

    if (apptDetails.scheduled_date && isToday(parseISO(apptDetails.scheduled_date)) && apptDetails.schedule_status !== 'On Hold') {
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

        if (apptDetails?.status === 'On Hold') {
          setManageScheduling(prevState => ({
            ...prevState,
            fee_info: 'The appointments you are attempting to place On Hold are scheduled for today. On Hold requests on the same day of appointment(s) are subject to a $25 fee.',
          }));
        } else if (apptDetails?.status === 'Cancel') {
          setManageScheduling(prevState => ({
            ...prevState,
            fee_info: 'The appointments you are attempting to Cancel are scheduled for today. Cancellations on the same day of appointment(s) are subject to a $25 fee.',
          }));
        } else if (apptDetails?.status === 'Rescheduled') {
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

    if (apptDetails?.status === 'On Hold') {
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
    } else if (apptDetails?.status === 'Cancel') {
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

  const manageSchedulingStatus = (data: ApptDetails) => {
    setApptDetails(data);
    setShowCancel(true);
  };

  useEffect(() => {
    if (apptDetails.status === 'Rescheduled') {
      setShowHoldValid(false)
      setShowReScheduleValid(true)
      setShowCancelValid(false);
    } else if (apptDetails.status === 'Cancel') {
      setShowCancelValid(true);
      setShowReScheduleValid(false)
      setShowHoldValid(false)
    } else {
      setShowHoldValid(true)
      setShowReScheduleValid(false)
      setShowCancelValid(false);
    }


  }, [apptDetails])

  useEffect(() => {

    if (showCancel) {
      getSchedulingDetails();
      setModalVisible(true);
    }

  }, [showCancel, appointments]);

  const closeModal = () => {
    setShowCancel(false);
    setModalVisible(false);
    setAddOnPagePopUp(false)

  };
  const redirecToAddonPage = async () => {
    dispatch(clearOrder());
    //  await addPlanRequestedData();
    //  await setAlaPlan();
    //  await addPropertyData();
    await precheckedServices();
    navigate(`/pricing/alacarte?square_foot=${listing.square_footage}&zipcode=${listing.zip_code}`, { state: { key: 'yes' } });
  };

  const precheckedServices = (async () => {
    dispatch(clearOrder());
    await addPlanRequestedData();
    await setAlaPlan();
    await addPropertyData();

    productLists?.forEach(async (product: any) => {
      if (product?.product) {
        const planData: CartItemModel = {
          name: product?.product?.name,
          id: product?.product?.id,
          price: product?.product?.price,
          initialPrice: product?.product?.initialPrice,
          product_variant_id: product?.product?.product_variant_id,
          discount: 0,
          quantity: 1,
          sub_products: [],
          type: "included",
          code: product?.product?.code,
          time: product?.product?.time ? product?.product?.time : 0,
          distance_charge: product?.product?.distance_charge && product?.product?.distance_charge,
          meta: {},
        };

        const itemExists = cart.some(
          (cartItem: CartItemModel) => cartItem.id === planData.id
        );

        // if (!itemExists) {
        dispatch(addToOrder(planData));
        // }
      }
    });

    navigate(`/pricing/alacarte?square_foot=${listing.square_footage}&zipcode=${listing.zip_code}`);
  });


  const processScheduling = (data) => {
    data.appointment_id = apptDetails.appointment_id;
    data.status = apptDetails.status;
    data.fee_amount = manageScheduling.fee_amount;
    data.product_id = manageScheduling.product_id;
    data.access_access_date = data.access_access_date ? databaseFormat(data.access_access_date) : data.access_access_date;

    OrderService.manageScheduling(listingId, data).then((response) => {
      setModalVisible(false);
      if (apptDetails.status === 'On Hold') {
        toast.success(toTitleCase(`This order has been placed On Hold.\n Orders placed on hold can be rescheduled at your convenience.
         Simply return to your dashboard and click \"Scheduling\" on the order you wish to update.\n We will reach out 
         to you for an update if you do not reschedule within 2 weeks.`))
      } else if (apptDetails.status === 'Cancel') {
        toast.success(toTitleCase(' This order has been Cancelled.'));
      } else if (apptDetails.status === 'Rescheduled') {
        toast.success(toTitleCase("Appointment has been successfully rescheduled."))
      }
      setDataFetched(prevState => !prevState);
      dispatch(getAppointmentDetail(listingId));
      setShowCancel(false);
      // toast.success(toTitleCase('Your request to reschedule has been submitted!'));

    }, (error) => {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        error.message ||
        error.toString();
      toast.warning(toTitleCase(`we simply show message of ${listing.address} has been ${apptDetails?.status} was declined.`));
      toast.error(toTitleCase(message));
    })
  }


  return (
    <div className="accordion mb-3 rocket-ListAccordion add-extra-class" id="accordionExample" ref={ref}>
      <h2 className="accordion-header" id="headingOne">
        <button className="accordion-button btn btn-sm " type="button" style={{ backgroundColor: '#e8f5ff' }}>
          <span>
            {title}
          </span>
        </button>
      </h2>

      <div className="accordion-item">
        <div className="accordion-collapse" aria-labelledby="headingOne" data-bs-parent="#accordionExample">
          <div className="accordion-body ">
            <Stack spacing={1} direction="row" className='buttonlistbox' justifyContent="flex-end" style={{ padding: '20px' }}>
              {/*{!shouldHideButton(listing?.access_date) && */}
              {/*  <Button variant="contained" color="primary"*/}
              {/*    onClick={() => { redirecToAddonPage() }}>*/}
              {/*    Add New Appointment*/}
              {/*  </Button>*/}
              {/*}*/}

              {listing?.status !== 'cancelled' && showSchedulingButtons() && (
                <>
                  {listing?.status !== 'On Hold' && (
                    <Button
                      variant="contained"
                      color="warning"
                      onClick={() => {
                        const tempApptDetails = getOnHoldOrCancelAppointmentDetails();
                        manageSchedulingStatus({ ...tempApptDetails, status: 'On Hold' });
                      }}
                    >
                      Place All Appointments On Hold
                    </Button>
                  )}
                  <Button
                    variant="contained"
                    color="error"
                    onClick={() => {
                      const tempApptDetails = getOnHoldOrCancelAppointmentDetails();
                      manageSchedulingStatus({ ...tempApptDetails, status: 'Cancel' });
                    }}
                  >
                    Cancel All Appointments
                  </Button>
                </>
              )}

              {hasInstallServices() && (
                <Button variant="contained" /*color="secondary"*/
                  sx={{
                    color: 'primary',
                    backgroundColor: 'black',
                    '&:hover': {
                      backgroundColor: 'rgba(0, 0, 0, 0.8)', // Slightly darker background on hover
                    },
                  }}
                  onClick={() => { toggleRemoveInventoryModal() }}>Remove Inventory</Button>
              )}
            </Stack>

            <hr />

            <Box className="ServicesType">
              <Row>
                {appointments?.map((data) => {
                  const hasRemovalService = data?.appointment_services.some(service => service?.service_type?.startsWith("Removal") ||
                    service.service_type === "removal" ||
                    service.service_type === "rl_removal");

                  return (

                    <Col md="6">
                      <Card className='servicesCards'>
                        <CardContent>
                          <Row>
                            <Col md={12} className='mb-3'>
                              <Stack spacing={2} direction="row" >
                                <Typography variant="h3">Appointment Date: {niceDateSimple(data?.scheduled_date)} @ {data?.scheduled_time !== null ? convertTo12HourFormat(data?.scheduled_time) : 'Any Time'}  </Typography>
                                {data.pName &&
                                  <Typography variant="h3">Photographer : {firstName(data?.pName)}</Typography>
                                }
                              </Stack>

                            </Col>
                            <Col md={12} className='text-end'>
                              {data?.ETA && isToday(new Date(data.ETA * 1000)) && (

                                <Stack spacing={2} direction="row">
                                  <Typography variant="h3" className='mb-3'>ETA : {dataFormate(data?.ETA)} </Typography>
                                </Stack>

                              )}

                            </Col>

                            <Col sm={12}>

                              <Stack spacing={2} direction="row" justifyContent="flex-start" className='buttonlistbox'>
                                {
                                  data.cancelled_ts ? (
                                    <Typography variant="h3">
                                      Appointment Cancelled on {dataFormate(data?.cancelled_ts)}
                                    </Typography>
                                  ) : data.completed_ts ? (
                                    <Typography variant="h3">
                                      Appointment Completed on {dataFormate(data?.completed_ts)}
                                    </Typography>
                                  ) :
                                    showSchedulingButtons(data) ?
                                      (
                                        <>
                                          <Button
                                            variant="contained"
                                            color="primary"
                                            onClick={() => manageSchedulingStatus({ ...data, status: 'Rescheduled' })}
                                          >
                                            Reschedule Appointment
                                          </Button>
                                        </>
                                      )
                                      : ""
                                }
                              </Stack>
                            </Col>
                          </Row>
                          {/* <Row>
                            <Col>
                            <Stack spacing={2} direction="row"  justifyContent="flex-start" className=' buttonlistbox'>
                              {!shouldHideButton(data?.scheduled_date) && !fullyBookedDates.some((item) => item.date === data?.scheduled_date) && <Button
                                variant="contained"
                                color="primary"
                                onClick={() => {
                                  setAddOnPagePopUp(prevState => !prevState)
                                }
                                }
                              >
                                Add Service to Appt
                              </Button>}
                        </Stack>
                      </Col>
                          </Row> */}
                          <Row>
                            <Col md="12">

                              <TableContainer className='mytablebox mt-4' component={Paper}>
                                <Table sx={{ minWidth: 300 }} aria-label="customized table">
                                  <TableHead>
                                    <TableRow>
                                      <StyledTableCell  >Service</StyledTableCell>
                                      <StyledTableCell>Scheduling Status</StyledTableCell>
                                      <StyledTableCell >Appointment Status </StyledTableCell>
                                      <StyledTableCell >note </StyledTableCell>
                                    </TableRow>
                                  </TableHead>
                                  <TableBody>
                                    {data?.appointment_services.map((row) => {
                                      const statusDescription = getAppointStatus(row);

                                      if (statusDescription.startsWith("Service Removed")) return null;
                                      if (row.product?.code === 'prep_time') return null;
                                      if (row.product?.code === 'amenity_photos') return null;


                                      return (
                                        <StyledTableRow key={row?.id}>
                                          <StyledTableCell component="td" scope="row mr-3" >
                                            {row?.service_type ? niceName(row.service_type) : (row?.product?.nice_name || "")}
                                            {row?.typeInstallRemoval ?
                                              row?.typeInstallRemoval?.type === "lockbox" ?
                                                `- ${row?.typeInstallRemoval?.lockboxType} - ${row?.typeInstallRemoval?.serial_number}` :
                                                `- ${row?.typeInstallRemoval?.type}  ${row?.typeInstallRemoval?.description ? `- ${row?.typeInstallRemoval?.description}` : ''}` :
                                              ""}

                                            {(
                                              row?.service_type === 'installation' ||
                                              row?.service_type === 'removal' ||
                                              row?.service_type === 'rl_removal') ||
                                              (!row?.service_type &&
                                                [productsServiceIds.installation, productsServiceIds.removal, productsServiceIds.rl_removal].includes(row?.product?.id))
                                              && (row?.typeInstallRemoval?.type) ?
                                              <span
                                                className='viewImages'
                                                style={{ color: '#1474be', cursor: 'pointer', marginLeft: '29px' }}
                                                onClick={() => showImage(row)}>
                                                view image
                                              </span> : ''
                                            }
                                          </StyledTableCell>
                                          <StyledTableCell component="td" scope="row mr-3">
                                            {data?.schedule_status ? niceName(data?.schedule_status) : 'Needs To Be  Scheduled'}
                                          </StyledTableCell>
                                          <StyledTableCell component="td" scope="row mr-3">
                                            {getAppointStatus(row)}
                                          </StyledTableCell>
                                          <StyledTableCell component="td" scope="row mr-3">
                                            {getServiceNote(row)}
                                          </StyledTableCell>
                                        </StyledTableRow>
                                      )
                                    })}
                                  </TableBody>
                                </Table>
                              </TableContainer>

                            </Col>

                          </Row>
                        </CardContent>
                      </Card>
                    </Col>
                  )
                })}
              </Row>
            </Box>
            <Box>
              <Typography sx={{ marginTop: '40px' }} variant="h4" component="h4">Standing Instructions</Typography>
              <TableContainer className='mytablebox mt-4' component={Paper}>
                <Table sx={{ minWidth: 300 }} aria-label="customized table" className='Standing-Instructions'>
                  <TableHead>
                    <TableRow>
                      <StyledTableCell>Group</StyledTableCell>
                      <StyledTableCell>Instructions</StyledTableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {instruction?.map((row) => (
                      <StyledTableRow key={row?.id}>
                        <StyledTableCell component="th" scope="row mr-3">
                          {row?.name}
                        </StyledTableCell>
                        <StyledTableCell component="th" scope="row mr-3">
                          {row?.note}
                        </StyledTableCell>
                      </StyledTableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          </div>
        </div>
      </div>

      <CustomModal
        showConfirmCallToAction={true}
        show={showRemoveInventoryModal}
        close={toggleRemoveInventoryModal}
        footer={false}
        header={true}
        headerTitle="Remove Inventory"
        size="lg"
        className="rl-custom-modal"
      >
        <Modal.Body >
          <RemoveInventory
            removeInventory={listingId}
            toggleInventoryModal={toggleRemoveInventoryModal}
            setDataFetched={setDataFetched}
            marketId={listing?.market_id}
          />

        </Modal.Body>
      </CustomModal>

      <CustomModal
        showConfirmCallToAction={true}
        show={showCarousel}
        close={handleCloseModal}
        footer={false}
        header={true}
        headerTitle={`${ViewMedia?.typeInstallRemoval?.type} - Image`}
        size="xl"
      >
        <Modal.Body >
          {
            ViewMedia?.typeInstallRemoval ? (
              ViewMedia?.typeInstallRemoval?.filename ?
                (
                  <img
                    className='rl-image extra-view-image'
                    src={`${process.env.REACT_APP_AWS_IMAGE_URL_KEY}${ViewMedia?.typeInstallRemoval?.filename}`}
                    alt="Not Found"
                    style={{ marginBottom: '12px', maxWidth: '100%', maxHeight: '750px' }}
                  />)
                :
                (
                  ViewMedia?.typeInstallRemoval?.type === 'post' ? (
                    <img
                      className='rl-image extra-view-image'
                      src={getImageUrl(ViewMedia?.typeInstallRemoval?.description)}
                      alt="Not Found"
                      style={{ marginBottom: '12px' }}
                    />
                  ) : (
                    ViewMedia?.typeInstallRemoval?.type === 'lockbox' ?
                      (<img
                        className='rl-image extra-view-image'
                        src={getImageUrl(ViewMedia?.typeInstallRemoval?.lockboxType)}
                        alt="Not Found"
                        style={{ marginBottom: '12px' }}
                      />)
                      :
                      (<img
                        className='rl-image extra-view-image'
                        src={getImageUrl(ViewMedia?.typeInstallRemoval?.type)}
                        alt="Not Found"
                        style={{ marginBottom: '12px' }}
                      />)
                  )
                )
            ) : (
              ''
            )
          }
        </Modal.Body>
      </CustomModal>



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
                {showReScheduleValid &&
                  <><Row>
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
                    </Row></>
                }
                {showCancelValid &&
                  <>
                    {/*<Alert severity="warning" className='mb-4' sx={{ justifyContent: 'center' }}>*/}
                    {/*  <Typography variant="h5" >*/}
                    {/*    This will cancel services in this appointment. Our team will reach out to process any refunds if applicable.*/}
                    {/*  </Typography>*/}
                    {/*</Alert>*/}

                    <Typography variant="h5" className='mb-3'>
                      {manageScheduling.message}
                    </Typography>
                  </>
                }
                {showHoldValid &&
                  <Typography variant="h5" className='mb-3'>
                    {manageScheduling.message}
                  </Typography>}

                {/*<Button*/}
                {/*  variant="contained"*/}
                {/*  size="large"*/}
                {/*  color="inherit"*/}
                {/*  sx={{ m: 2 }}*/}
                {/*  onClick={closeModal}*/}
                {/*>*/}
                {/*  cancel*/}
                {/*</Button>*/}
                <Button type="submit" variant="contained" size="large" sx={{ m: 2 }}>
                  {manageScheduling.btn_text}
                </Button>
              </Form>
            </Box>
          </FormProvider>

        </Modal.Body>
      </CustomModal>

      <CustomModal
        showConfirmCallToAction={true}
        show={addOnPagePopUp}
        close={closeModal}
        footer={false}
        header={true}
        headerTitle=""
        size="xl"
        className="rl-custom-modal"
      >
        <Modal.Body >
          <Typography variant="h5" >
            changing or adding services on an appointment within 72 hours may cause the appointment time to
            change. We will send a new scheduling confirmation by sms and email
          </Typography>
          <Button onClick={precheckedServices} variant="contained" size="large" sx={{ m: 2 }}>
            continue
          </Button>
        </Modal.Body>
      </CustomModal>
    </div>
  )
}
)
Appointments.defaultProps = {
  title: '',
  appointments: [],
  instruction: '',
  listingId: ''
};

export default Appointments;
