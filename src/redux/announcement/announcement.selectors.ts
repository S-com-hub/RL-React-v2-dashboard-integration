import { createSelector } from "reselect";
import { RootState } from "../store";

const selectAnnouncements = (state: RootState) => state.announcement;

export const selectAnnouncementList = createSelector(
  [selectAnnouncements],
  (announcement) => announcement.announcementsList
);
