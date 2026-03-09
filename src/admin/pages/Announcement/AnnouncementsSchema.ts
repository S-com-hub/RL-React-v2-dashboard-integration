import * as Yup from "yup";
import { AnnouncementModel } from "../../../shared/model/Announcement";

export interface FormAnnouncement extends AnnouncementModel {}

export const AnnouncementSchema = Yup.object({
  title: Yup.string().required("Title is required"),
  message: Yup.string().required("Description is required"),
  activates_ts: Yup.date().nullable().optional(),
  expires_ts: Yup.date().nullable().optional(),
  // activates_ts: Yup.date().nullable().required("Start date is required"),
  // expires_ts: Yup.date()
  //   .nullable()
  //   .min(Yup.ref("activates_ts"), "End Date should be later than Start Date")
  //   .required("End date is required"),
});
