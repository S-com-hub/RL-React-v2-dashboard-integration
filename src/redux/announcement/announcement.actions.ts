// store
import { AppThunk } from "../store";
import {
  ADD_ANNOUNCEMENT,
  DELETE_ANNOUNCEMENT,
  EDIT_ANNOUNCEMENT,
  GET_ANNOUNCEMENT_LIST,
  SELECTED_ANNOUNCEMENT,
} from "./announcement.types";
import { REQUEST_FAIL, REQUEST_SUCCESS } from "../status/status.types";
// services
import AnnouncementService from "../../api/annoucement.service";
// models and toaster
import { AnnouncementModel } from "../../shared/model/Announcement";
import { FilterModel } from "../../shared/model/FilterModel";
import { toast } from "react-toastify";
import { toTitleCase } from "../../utils/TitleCase";

//get announcement list
export const getAnnouncementList =
  (data: FilterModel): AppThunk =>
  async (dispatch) => {
    return AnnouncementService.getAnnouncementList(data).then(
      (response) => {
        dispatch({
          type: GET_ANNOUNCEMENT_LIST,
          payload: {
            announcementData: response.announcementsList,
            lastCreatedAnnouncement:response.lastCreatedAnnouncement,
            paginationData: response.paginationDetails,
          },
        });
        return Promise.resolve();
      },
      (error) => {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();

        toast.warning(message, { autoClose: false });
        return Promise.reject();
      }
    );
  };

// get announcement det by id
export const getAnnouncementById =
  (id: number): AppThunk =>
  async (dispatch) => {
    return AnnouncementService.getAnnouncementById(id).then(
      (response) => {
        dispatch({
          type: SELECTED_ANNOUNCEMENT,
          payload: { selectedAnnouncement: response },
        });
        return Promise.resolve();
      },
      (error) => {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();

        toast.warning(message, { autoClose: false });
      }
    );
  };

// add announcement
export const addAnnouncement =
  (data: AnnouncementModel): AppThunk =>
  async (dispatch) => {
    return AnnouncementService.addAnnouncement(data).then(
      (response) => {
        if (response.status === 201 || response.status === 200) {
          dispatch({
            type: ADD_ANNOUNCEMENT,
            payload: { announcementData: response.data.data },
          });

          dispatch({
            type: REQUEST_SUCCESS,
          });

          toast.success(
            toTitleCase(
              response.data.data.title + " have successfully added ...!"
            )
          );
        }
        return Promise.resolve();
      },
      (error) => {
        dispatch({
          type: REQUEST_FAIL,
        });

        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();

        toast.warning(message, { autoClose: false });
      }
    );
  };

// edit announcement
export const editAnnouncement =
  (data: AnnouncementModel, announcementId: number): AppThunk =>
  async (dispatch) => {
    return AnnouncementService.editAnnouncement(data, announcementId).then(
      (response) => {
        if (response.status === 201 || response.status === 200) {
          dispatch({
            type: EDIT_ANNOUNCEMENT,
          });

          dispatch({
            type: REQUEST_SUCCESS,
          });
        }

        return Promise.resolve();
      },
      (error) => {
        dispatch({
          type: REQUEST_FAIL,
        });
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();

        toast.warning(message, { autoClose: false });
      }
    );
  };
// add discount_code
export const deleteAnnouncement =
  (announcementId: number): AppThunk =>
  async (dispatch) => {
    return AnnouncementService.deleteAnnouncement(announcementId).then(
      (response) => {
        dispatch({
          type: DELETE_ANNOUNCEMENT,
          payload: { announcementId: announcementId },
        });
        getAnnouncementList({});
        toast.success(
          toTitleCase("selected announcement have successfully deleted ...!")
        );
        return Promise.resolve();
      },
      (error) => {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();

        toast.warning(message, { autoClose: false });
      }
    );
  };
