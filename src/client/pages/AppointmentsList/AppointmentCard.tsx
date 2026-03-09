import React, { Dispatch, useState } from 'react';
import {
    Box,
    Typography,
    Button,
    Paper
} from '@mui/material';
import { firstName, niceName } from '../../../utils/Split';
import { convertTo12HourFormat, dataFormate, formatMinutes, niceDateSimple, shouldHideButton } from '../../../utils/DateFormat';
import { isAfter, isToday, parseISO } from 'date-fns';
import { addPropertyDetail, clearOrder, getAppointmentDetail } from '../../../redux/order/order.actions';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { usePropertyOperations } from '../../../hooks/usePropertyOperations';
import { CustomModal } from '../../../shared/components/Modal/CustomModal';
import { Modal } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { toTitleCase } from '../../../utils/TitleCase';
import { ProductCodes } from '../../../shared/enums/product-code';
import ListingService from "../../../api/listing.service";
import AppointmentService from '../../../api/appointment.service';
import RescheduleAppointment from './RescheduleAppointment';

interface ApptDetails {
    ETA: string | null;
    appointment_id: number | null;
    schedule_status: string;
    scheduled_date: string | null;
    scheduled_time: string;
    status: string;
    listing_id?: number;
}

const AppointmentCard: React.FC<{ appointment: any, listing: any, setPageRefresh: React.Dispatch<React.SetStateAction<boolean>> }> = ({ appointment, listing, setPageRefresh }) => {
    const dispatch: Dispatch<any> = useDispatch();
    const navigate = useNavigate();
    const { addPropertyData, addPlanRequestedData, setAlaPlan } = usePropertyOperations();
    const aaptInitialData: ApptDetails = {
        ETA: null,
        appointment_id: null,
        schedule_status: '',
        scheduled_date: null,
        scheduled_time: '',
        status: '',
    }
    const [apptDetails, setApptDetails] = useState(aaptInitialData);
    const [showRescheduleModal, setShowRescheduleModal] = useState<boolean>(false);
    const [appointmentActions , setAppointmentActions] = useState<{onHold: boolean;cancel: boolean; status : string}>({onHold: false,cancel: false, status: ''});
    const [otherServices, setOtherServices] = useState([]);
    const showSchedulingButtons = (data = null) => {
        let lastItem;
        if (data) {
            lastItem = data;
        } else {
            const reorderedAppointments = listing?.appointment.sort((a, b) => a?.arrival_time_ts - b?.arrival_time_ts)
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
    const redirecToAddonPage = async () => {
        dispatch(clearOrder());
        await addPlanRequestedData();
        await setAlaPlan();
        await addPropertyData();
        navigate(`/pricing/alacarte?square_foot=${listing.square_footage}&zipcode=${listing.zip_code}`, { state: { key: 'yes' } });
    };

    const manageReschedulingStatus = async (data) => {
        ListingService.getListings({'listing_id': data.listing_id})
          .then(response => {
              dispatch(addPropertyDetail(response[0]))
          }).catch( error => {
              console.error(error);
          })

        setApptDetails({
          ...appointment
        });
        setShowRescheduleModal(true);
    };
    const appointmentModelActions = async (status:string) => {
        if(status === 'cancel'){
           const newShowState = !appointmentActions.cancel;
           setAppointmentActions((prev) => ({ ...prev, cancel: newShowState,status}));
           if (newShowState) {
               await fetchOtherServices();
           }
        }
        if(status === 'onHold'){
           const newShowState = !appointmentActions.onHold;
           setAppointmentActions((prev) => ({ ...prev, onHold: newShowState,status }));
        }
    };
    const closeAppointmentActionModel = () => {
        setAppointmentActions({ onHold: false, cancel: false, status: '' });
    };
    const fetchOtherServices = async () => {
        const listingId = appointment?.listing_id;
        AppointmentService.getOtherServices(listingId)
            .then((response) => {
                setOtherServices(response || []);
            })
            .catch((error) => {
                const message =
                    error?.response?.data?.message ||
                    error?.message ||
                    'Failed to load other services';
                toast.error(message);
            })
    };

    const getOnHoldOrCancelAppointmentDetails = () => {
        const reorderedAppointments = [...appointment].sort((a, b) => a.ETA - b.ETA)
            .filter((appt) => !appt.completed_ts);
        return reorderedAppointments[0];
    }

    const showOtherServices = appointment?.appointment_services?.some((service) =>
        [ProductCodes.UNLIMITED_PHOTOS, ProductCodes.LUXURY_PHOTOS, ProductCodes.COMMUNITY_PHOTOS].some((code) =>
            service?.product?.code?.includes(code)
        )
    );
    const getServiceTime = () => {
        return appointment?.appointment_services?.reduce((total, service) => {
            return total + (service.service_time || 0);
        }, 0);
    };
    const handleAppointmentAction = async () => {
       const listingId = appointment?.listing_id;
       const appointmentId = appointment?.id;
       const payload = { listingId, appointmentId };

       try {
           if (appointmentActions.status === 'cancel') {
               await AppointmentService.cancelAppointment(payload);
               toast.success(toTitleCase('Appointment services cancelled successfully'));
           } else if (appointmentActions.status === 'onHold') {
               await AppointmentService.onHoldAppointment(payload);
               toast.success(toTitleCase('Appointment services placed on hold successfully'));
           }
           setAppointmentActions((prev) => ({
               ...prev,
               [appointmentActions.status]: false,
               status:''
           }));
           setPageRefresh((prev) => !prev);
       } catch (error: any) {
           const message =
               error?.response?.data?.message ||
               error.message ||
               error.toString();
               toast.error(toTitleCase(message));
       }
    };
    const renderActions = () => {
        let hasButtons = false;
        let showCancel = false;
        let showOnHold = false;
        let showReschedule = false;

        if (listing.status !== 'cancelled' && !appointment?.arrived_ts && !appointment?.completed_ts && showSchedulingButtons(appointment)) {
            hasButtons = true;
            showCancel = true;
            if (appointment?.status !== 'On Hold' && !appointment?.completed_ts) {
                showOnHold = true;
            }
        }
        if (showSchedulingButtons(appointment)  && !appointment?.completed_ts && !appointment?.arrived_ts) {
            hasButtons = true;
            showReschedule = true;
        }

        if (!hasButtons) return <></>;

        return <Box className={'appt-actions-grid'}>
            {showCancel && (
              <Button
                variant="contained"
                size="small"
                className="appt-action-btn btn-cancel"
                onClick={() => appointmentModelActions('cancel')}
              >
                  CANCEL
              </Button>
            )}

            {showOnHold && (
              <Button
                variant="contained"
                size="small"
                className="appt-action-btn btn-hold"
                onClick={() => appointmentModelActions('onHold')}
              >
                  PLACE ON HOLD
              </Button>
            )}

            {showReschedule && (
              <Button
                  variant="contained"
                  size="small"
                  className="appt-action-btn btn-reschedule"
                  onClick={() => manageReschedulingStatus({ ...appointment })}
              >
                RESCHEDULE
              </Button>
            )}
        </Box>;
    }

    const renderCompletionStatus = () => {
        return <Typography variant={'caption'} className={'appt-caption'}>
            Completed on {dataFormate(appointment.completed_ts)}
        </Typography>
    }
  const getApptServieStatus = (activeStatus) => {
   switch (activeStatus?.status) {
        case "complete":
          return "Completed on " + dataFormate(activeStatus.added_datetime);
        case "removed":
          return "Service Removed on " + dataFormate(activeStatus.added_datetime);
        case "incomplete":
          return "Incompleted on " + dataFormate(activeStatus.added_datetime);
        case "partial_complete":
          return "Partially completed on " + dataFormate(activeStatus.added_datetime);
        default:
          return niceName(activeStatus?.status);
      }
  }
    const renderService = (service, renderType: 'card'|'modal' = 'card') => {
        if (service.product?.code === 'prep_time') return null;
        if (service.product?.code === 'amenity_photos') return null;
        if (renderType === 'card') {
            return (
              <Box key={service.id} className="appt-services-list">
                <Typography variant="body2" className="appt-service-name">
                    {service?.service_type ? niceName(service.service_type) : (service?.product?.nice_name || "")}
                </Typography>
                 <Typography variant="body2" className="appt-service-name">
                    {service?.appt_service_status?.status? getApptServieStatus(service?.appt_service_status) : ""}
                </Typography>
                <Typography variant="body2" className="appt-service-name">
                    {service?.appt_service_status?.status === 'incomplete' || service?.appt_service_status?.status === 'partial_complete' ?
                      service?.appt_service_status?.note :
                      (service?.instructions) ? service?.instructions : ''}
                </Typography>
            </Box>)
        } else {
            return (
              <div key={service.id} className="service-item">
                  {service?.service_type
                    ? niceName(service.service_type)
                    : service?.product?.nice_name || ""}
              </div>
            )
        }
    }

    return (
        <div className="appointments-scope">
            <Box className="appointment-card-row">
                <Paper elevation={1} className="appointment-card-paper">
                    <Box className="appt-card-header">
                        <Typography variant="caption" className="appt-caption">
                            <Box component="span" className="appt-caption-label">DATE : </Box>{niceDateSimple(appointment?.scheduled_date)} @ {appointment?.scheduled_time !== null ? convertTo12HourFormat(appointment?.scheduled_time) : 'Any Time'}
                        </Typography>
                        {appointment?.arrival_time_ts && isToday(new Date(appointment?.arrival_time_ts * 1000)) && (
                            <Typography variant="caption" className="appt-caption">
                                <Box component="span" className="appt-caption-label">ETA : </Box>{dataFormate(appointment?.arrival_time_ts)}
                            </Typography>
                        )}

                        <Typography variant="caption" className="appt-caption">
                            <Box component="span" className="appt-caption-label">PHOTOGRAPHER : </Box>{firstName(appointment?.service_schedule?.admin?.name)}
                        </Typography>

                        <Typography variant="caption" className="appt-caption">
                            <Box component="span" className="appt-caption-label">DURATION : </Box>{formatMinutes(getServiceTime())}
                        </Typography>

                        <Typography variant="caption" className="appt-caption">
                            <Box component="span" className="appt-caption-label">STATUS : </Box>{appointment?.status ? appointment?.status : 'Needs To Be Scheduled'}
                        </Typography>

                        {appointment.completed_ts && (renderCompletionStatus())}
                    </Box>

                    {renderActions()}

                    <Box className="appt-services">
                        <Box className="appt-services-list">
                            <Typography variant="caption" className="appt-services-title">
                                Services
                            </Typography>
                            <Typography variant="caption" className="appt-services-title">
                                Status
                            </Typography>
                             <Typography variant="caption" className="appt-services-title">
                                Note
                            </Typography>
                        </Box>

                        {appointment?.appointment_services?.map((service, index) => (
                          renderService(service)
                        ))}

                    </Box>
                </Paper>
            </Box>

            <CustomModal
                showConfirmCallToAction={true}
                show={appointmentActions.status ==='cancel'? appointmentActions.cancel : appointmentActions.onHold}
                close={closeAppointmentActionModel}
                footer={false}
                header={true}
                headerTitle={`${appointmentActions.status ==='cancel' ? 'Cancel' : 'On Hold'} Appointment ${niceDateSimple(appointment?.scheduled_date)}`}
                size={appointmentActions.status ==='cancel' ? "md" : "lg"}
                className="rl-custom-modal"
            >
                <Modal.Body>
                   {appointmentActions.status === 'cancel' && (
                          <div className="cancel-appointment-modal-content">
                              <div
                                  className={`appointment-services-container ${
                                    showOtherServices && otherServices.length > 0
                                        ? "two-column"
                                        : "single-column"
                                     }`}
                                 >
                                <div className="services-column">
                                    <h4 className="services-title">Services</h4>
                                    {appointment?.appointment_services?.map((service) => (
                                       renderService(service, 'modal')
                                    ))}
                                </div>

                                {showOtherServices && otherServices.length > 0 && (
                                    <div className="services-column">
                                        <h4 className="services-title">Other Services</h4>
                                        {otherServices.map((item) => (
                                            <div key={item.id} className="service-item">
                                                {item?.product?.nice_name}
                                            </div>
                                        ))}
                                    </div>
                                )}
                             </div>
                             <div className="cancel-btn-container">
                                 <Button
                                     variant="contained"
                                     size="large"
                                     className="appt-action-btn btn-cancel"
                                     onClick={handleAppointmentAction}
                                 >
                                     Cancel Appointment
                                 </Button>
                             </div>
                           </div>

                    )}
                    {appointmentActions.status === 'onHold' && (
                       <>
                           <Typography variant="h5" className="mb-3">
                               Appointment related to this order will be removed from our schedule
                               until you contact us to reschedule. Are you sure you wish to place
                               this order On Hold?
                           </Typography>

                           <div className="cancel-btn-container">
                               <Button
                                   variant="contained"
                                   size="large"
                                   className="appt-action-btn btn-cancel"
                                   onClick={handleAppointmentAction}
                               >
                                   On Hold Appointment
                               </Button>
                           </div>
                       </>
                    )}
                </Modal.Body>
            </CustomModal>

            {showRescheduleModal &&
                <RescheduleAppointment
                    appt={apptDetails}
                    listing={listing}
                    setPageRefresh={setPageRefresh}
                />
            }
        </div>
    )
};

export default AppointmentCard;