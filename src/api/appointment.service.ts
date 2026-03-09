import axiosInstance from "./interceptors/axios";

const getOtherServices = async (listingId: number) => {
  const response = await axiosInstance.get(`/appointment/${listingId}/other-services`);
  return response.data.data;
}
const cancelAllAppointments = async (appointmentId: number, data: any = {}) => {
  return axiosInstance.post(`/appointment/${appointmentId}/cancel`, data);
};
const onholdAllAppointments = async (appointmentId: number, data: any = {}) => {
  return axiosInstance.post(`/appointment/${appointmentId}/hold`, data);
};

const onHoldAppointment = async (data: {listingId: number; appointmentId: number}) => {
  const { listingId, ...payload } = data;
  return axiosInstance.post(`/appointment/${listingId}/on-hold-services`,payload);
};

const cancelAppointment = async (data: {listingId: number; appointmentId: number}) => {
  const { listingId, ...payload } = data;
  return axiosInstance.post(`/appointment/${listingId}/cancel-services`,payload);
};

const reschedulingAppointment =async (listing_id,data)=>{
  return await axiosInstance.post(`appointment/${listing_id}/reschedule-appointment`,data);
}

const AppointmentService = { 
  cancelAllAppointments,
  onholdAllAppointments,
  onHoldAppointment,
  cancelAppointment,
  getOtherServices,
  reschedulingAppointment
};

export default AppointmentService;