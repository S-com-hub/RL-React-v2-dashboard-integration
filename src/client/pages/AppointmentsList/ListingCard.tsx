import React, { Dispatch, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button, Tooltip
} from '@mui/material';
import AppointmentCard from './AppointmentCard';
import OrderService from '../../../api/order.service';
import { toast } from 'react-toastify';
import { toTitleCase } from '../../../utils/TitleCase';
import { useDispatch, useSelector } from 'react-redux';
import { getAppointmentDetail, getPhotosList } from '../../../redux/order/order.actions';
import { useNavigate } from 'react-router-dom';
import { CustomModal } from '../../../shared/components/Modal/CustomModal';
import { Modal } from 'react-bootstrap';
import RemoveInventory from '../../components/RemoveInventory/RemoveInventory';
import { RootState } from "../../../redux/store";
import ManageScheduling from '../../components/ListingDetail/ManageScheduling';
import { isAfter, isToday, parseISO } from 'date-fns';
import ConfirmationDialog from '../../../shared/components/Dialog/ConfirmationDialog';
import AppointmentService from '../../../api/appointment.service';
interface ApptDetails {
    ETA: string | null;
    appointment_id: number | null;
    schedule_status: string;
    scheduled_date: string | null;
    scheduled_time: string;
    status: string;
}
const ListingCard: React.FC<{ listing: any, setPageRefresh: React.Dispatch<React.SetStateAction<boolean>> }> = ({ listing, setPageRefresh }) => {
  const dispatch: Dispatch<any> = useDispatch();
  const navigate = useNavigate();
  const user: any = useSelector((state: RootState) => state.user.user);
  const aaptInitialData: ApptDetails = {
        ETA: null,
        appointment_id: null,
        schedule_status: '',
        scheduled_date: null,
        scheduled_time: '',
        status: '',
  }
  const [checkInstalledItems, setCheckInstalledItem] = React.useState<boolean>(false);
  const [showRemoveInventoryModal, setShowRemoveInventoryModal] = React.useState(false);
  const [showScheduling, setShowScheduling] = React.useState<boolean>(false);
  const [apptDetails, setApptDetails] = React.useState(aaptInitialData);
  const [showCancelDialog, setShowCancelDialog] = React.useState<boolean>(false);
  const [showHoldDialog, setShowHoldDialog] = React.useState<boolean>(false);

  const appointmentsServiceCheck = (data) => {
    const regularAppointments = data?.filter((appt) =>
      appt.appointment_services.every(service =>
        !service.service_type?.startsWith("Removal") &&
        service.service_type !== "removal" &&
        service.service_type !== "rl_removal" &&
        service.product?.addon_type_id !== 9
      )
    )
    return regularAppointments?.every(item => item?.completed_ts);
  }
  const manageSchedulingStatus = (data) => {
      setApptDetails({ ...data.appointment, action: data?.action || '', });
      setShowScheduling(true);
  };
  const showSchedulingButtons = (data = null) => {
      let lastItem;
      if (data) {
          lastItem = data;
      } else {
          const reorderedAppointments = listing?.appointments?.sort((a, b) => a?.arrival_time_ts - b?.arrival_time_ts)
              .filter((appt) => !appt.completed_ts);
          lastItem = reorderedAppointments[reorderedAppointments.length - 1];
      }
      const today = new Date();

      if (listing.status === 'cancelled') {
        return false
      } else if (listing.appointments.length <= 1) {
        return false
      } else if (listing.appointments.some(appt => appt.arrived_ts)) {
        return false
      } else if (listing.appointments.some(appt => appt.completed_ts)) {
        return false
      }
  
      if (lastItem && lastItem.scheduled_date) {
          return isAfter(parseISO(lastItem.scheduled_date), today) || isToday(parseISO(lastItem.scheduled_date));
      } else {
          return false;
      }
  }

  const toggleRemoveInventoryModal = () => {
    setShowRemoveInventoryModal((v) => !v);

  }
  const handleViewMediaClick = async (listing_id: any) => {
    try {
      await Promise.all([
        dispatch(getPhotosList(listing_id)),
        dispatch(getAppointmentDetail(listing_id))
      ]);
      navigate(`/order-history/manage-listing/${listing_id}`);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };
  const closeListing = () => {
    if (listing?.status === 'closed') {
      toast.warning(toTitleCase('listing status closed  already'));
    } else {
      OrderService.ListingUpdate(listing.id, { status: 'closed', is_website_enabled: 0, is_flyer_enabled: 0 }).then(
        (response) => {
          toast.success(toTitleCase('listing closed  successfully'));
          setPageRefresh((prev) => !prev);
          // dispatch(getPhotosList(listing?.id));
          // setListing(response?.data?.data)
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
  const hasInstallServices = () => {
    return listing?.appointments.some((appt) => {
      return appt.appointment_services.some((service) => {
        return service?.service_type === 'installation' || service?.service_type === 'rl_install' || service?.service_type?.endsWith('install') || service?.product?.addon_type_id === 6
      });
    });
  }
  const handleAccessMediaClick = () => {
    window.open(`${process.env.REACT_APP_ACCESS_MEDIA_URL}anon/media-preview/${listing?.id}`, '_blank', 'noopener,noreferrer');
  }

  const handleCancelAllAppointments = async () => {
    const firstAppointment = listing?.appointments[0];
    if (!firstAppointment) return;

    try {
      await AppointmentService.cancelAllAppointments(firstAppointment.id);
      toast.success(toTitleCase('All appointments cancelled successfully'));
      setShowCancelDialog(false);
      setPageRefresh((prev) => !prev);
    } catch (error: any) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        error.message ||
        error.toString();
      toast.error(toTitleCase(message));
    }
  };

  const handleHoldAllAppointments = async () => {
    const firstAppointment = listing?.appointments[0];
    if (!firstAppointment) return;

    try {
      await AppointmentService.onholdAllAppointments(firstAppointment.id);
      toast.success(toTitleCase('All appointments placed on hold successfully'));
      setShowHoldDialog(false);
      setPageRefresh((prev) => !prev);
    } catch (error: any) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        error.message ||
        error.toString();
      toast.error(toTitleCase(message));
    }
  };
  return (
    <>
      <Card elevation={2} className="appointments-scope listing-card">
        <CardContent className="listing-card-content">
          <Box className="listing-header">
            <Tooltip title={`ID: ${listing.id}`} placement={'left'} slotProps={{tooltip:{sx:{fontSize: '1rem'}}}} arrow>
              <Typography variant="h4" className="listing-address">
                {listing?.address} {listing.city}, {listing.state} {listing.zip_code}
              </Typography>
            </Tooltip>
            {user.is_parent && (
              <Typography variant="h4" className="listing-customer">
                {listing?.customer?.name}
              </Typography>
            )}
            <Box className="listing-actions">
              <Button
                variant="contained"
                className="listing-btn btn-view"
                onClick={() => { handleViewMediaClick(listing?.id) }}
              >
                VIEW DETAILS
              </Button>
              {(['active','completed'].includes(listing.status) && appointmentsServiceCheck(listing?.appointments) && listing?.can_close) && (
                <Button
                  variant="contained"
                  className="listing-btn btn-closes"
                  onClick={() => { closeListing() }}
                >
                  CLOSE LISTING
                </Button>
                )} 
              {/*<Button*/}
              {/*  variant="contained"*/}
              {/*  className="listing-btn btn-access"*/}
              {/*  onClick={handleAccessMediaClick}*/}
              {/*>*/}
              {/*  ACCESS MEDIA*/}
              {/*</Button>*/}
              {hasInstallServices() && (
                <Button variant="contained"
                  className="listing-btn btn-remove"
                  onClick={() => { toggleRemoveInventoryModal() }}>Remove Inventory</Button>
              )}
               {/*{showSchedulingButtons() && (*/}
               {/*   <>*/}
               {/*      {!listing.appointments.some(appt => appt.status === 'On Hold') && (*/}
               {/*       <Button*/}
               {/*        variant="contained"*/}
               {/*        className="listing-btn btn-hold"*/}
               {/*        onClick={() => {*/}
               {/*          manageSchedulingStatus({ appointment: listing?.appointments[0], action: 'On Hold' });*/}
               {/*        }}*/}
               {/*      >*/}
               {/*         Place All appointments on Hold*/}
               {/*      </Button>*/}
               {/*       )}*/}
               {/*      {!listing.appointments.some(appt => appt.status === 'Cancelled') && (*/}
               {/*       <Button*/}
               {/*        variant="contained"*/}
               {/*        className="listing-btn btn-cancel"*/}
               {/*        onClick={() => {*/}
               {/*           manageSchedulingStatus({ appointment: listing?.appointments[0], action: 'Cancel' });*/}
               {/*              }}*/}
               {/*      >*/}
               {/*        Cancel all Appointments*/}
               {/*      </Button>*/}
               {/*      )}*/}
               {/*   </>*/}
               {/*)}*/}
            </Box>
          </Box>

          <Typography variant="h5" className="appointments-title">
            APPOINTMENTS
          </Typography>

          {listing?.appointments?.length === 0 ? (
            <Typography variant="body1" className="no-appointments">
              NO APPOINTMENTS SCHEDULED
            </Typography>
          ) : (
            <Box className="appointments-grid">
              {listing?.appointments?.map((appointment) => (
                <AppointmentCard key={appointment.id} appointment={appointment} listing={listing} setPageRefresh={setPageRefresh}  />
              ))}
            </Box>
          )}
        </CardContent>
      </Card>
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
            removeInventory={listing?.id}
            toggleInventoryModal={toggleRemoveInventoryModal}
            setDataFetched={setPageRefresh}
            marketId={listing?.market_id}
          />

        </Modal.Body>
      </CustomModal>
         {showScheduling && (
           <ManageScheduling
             appt={apptDetails}
             listing={listing}
             setPageRefresh={setPageRefresh}
           />
         )}

         <ConfirmationDialog
           show={showCancelDialog}
           onClose={() => setShowCancelDialog(false)}
           onConfirm={handleCancelAllAppointments}
           title="Cancel All Appointments"
           message="Are you sure you want to cancel all appointments for this listing? This action will cancel all scheduled appointments."
           confirmText="Cancel All Appointments"
           confirmButtonClass="listing-btn btn-cancel"
         />

         <ConfirmationDialog
           show={showHoldDialog}
           onClose={() => setShowHoldDialog(false)}
           onConfirm={handleHoldAllAppointments}
           title="Place All Appointments on Hold"
           message="Appointments related to this order will be removed from our schedule until you contact us to reschedule. Are you sure you wish to place all appointments on hold?"
           confirmText="Place All on Hold"
           confirmButtonClass="listing-btn btn-hold"
         />

    </>
  );
};

export default ListingCard;