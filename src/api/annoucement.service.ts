
import { AnnouncementModel } from "../shared/model/Announcement";
import { FilterModel } from "../shared/model/FilterModel";
import { PaginationModel } from "../shared/model/Pagination";
import axiosInstance from "./interceptors/axios";

// get announcement list
const getAnnouncementList = async (data: FilterModel) => {
  const { page, limit } = data.paginationDetails;

  const response = await axiosInstance.get("/announcement", {
    params: { page, limit, search: data.searchParams },
  });
  const announcementsList: any[] = response.data.data.list;
  const lastCreatedAnnouncement: any[] = response.data.data.lastCreatedAnnouncement;

  const paginationDetails: PaginationModel = response.data.data._meta;
  const res_data = {
    announcementsList,
    lastCreatedAnnouncement,
    paginationDetails,
  };
  return res_data;
};

// get announcement dets by id
const getAnnouncementById = async (announcementId: number) => {
  let is_inactiveBoolean = false;
  let for_customerBoolean = false;
  let all_empBoolean = false;

  const response = await axiosInstance.get(`/announcement/${announcementId}`);
  if (response.data.data.is_inactive == 1) {
    is_inactiveBoolean = true;
  } else {
    is_inactiveBoolean = false;
  }
  if (response.data.data.for_customer == 1) {
    for_customerBoolean = true;
  } else {
    for_customerBoolean = false;
  }
  if (response.data.data.all_emp == 1) {
    all_empBoolean = true;
  } else {
    all_empBoolean = false;
  }
  const { id, type, message, activates_ts, expires_ts, title } =
    response.data.data;

  let announcement: AnnouncementModel = {
    id,
    type,
    message,
    activates_ts,
    expires_ts,
    is_inactive: is_inactiveBoolean,
    title,
    for_customer: for_customerBoolean,
    all_emp: all_empBoolean,
  };
  return announcement;
};

// create announcement
const addAnnouncement = async (data: AnnouncementModel) => {
  const {

    type,
    message,
    activates_ts,
    expires_ts,
    is_inactive,
    title,
    for_customer,
    all_emp
  } = data;

  const response = axiosInstance.post("/announcement", {
    type,
    message,
    activates_ts,
    expires_ts,
    is_inactive,
    title,
    for_customer,
    all_emp
  });
  return response;
};

// edit announcement
const editAnnouncement = async (
  data: AnnouncementModel,
  announcementId: number
) => {
  const {
    type,
    message,
    activates_ts,
    expires_ts,
    is_inactive,
    title,
    for_customer,
    all_emp
  } = data;

  return axiosInstance.patch(`/announcement/${announcementId}`, {
    type,
    message,
    activates_ts,
    expires_ts,
    is_inactive,
    title,
    for_customer,
    all_emp
  });
 
};

// delete announcement
const deleteAnnouncement = async (announcementId: number) => {
  return axiosInstance.delete(`/announcement/${announcementId}`);
};

const uploadImageToAws =async(image)=>{
  return axiosInstance.post(`/announcement/imageUpload`,{
    image
  });
}
const AnnouncementService = {
  getAnnouncementList,
  getAnnouncementById,
  addAnnouncement,
  editAnnouncement,
  deleteAnnouncement,
  uploadImageToAws
};
export default AnnouncementService;
