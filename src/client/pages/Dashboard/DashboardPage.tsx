import React, { Dispatch } from "react";
import { useNavigate } from "react-router-dom";

// redux
import { RootState } from "../../../redux/store";
import { useDispatch, useSelector } from "react-redux";
// ui
import ProfileSummary from "./ProfileSummary";
import { Col, Container, Row } from "react-bootstrap";
// model
import { UserProfileModel } from "../../../shared/model/UserProfile";
import { AffiliateModel } from "../../../admin/models/AffiliateModel";
import { AdvertisementModel } from "../../../shared/model/Advertisement";
import BannerCard from "../../components/Banner/BannerCard";
import { getAdvertisementList } from "../../../redux/advertisemnet/advertisement.actions";
import { PaginationModel } from "../../../shared/model/Pagination";
import { FilterModel } from "../../../shared/model/FilterModel";
import { AnnouncementModel } from "../../../shared/model/Announcement";
import { getAnnouncementList } from "../../../redux/announcement/announcement.actions";


interface DashboardPageProps {
  currentUser: UserProfileModel;
  affiliate?: AffiliateModel;
}

const DashboardPage: React.FunctionComponent<DashboardPageProps> = ({
  currentUser,
  affiliate,
}) => {
  // state
  const dispatch: Dispatch<any> = useDispatch();
  const advertisementData: AdvertisementModel[] = useSelector(
    (state: RootState) => state.advertisement.advertisementsList
  );
  const announcementData: AnnouncementModel[] = useSelector(
    (state: RootState) => state.announcement.announcementsList
  );

  // const latestAdvertisement: AdvertisementModel =
  //   advertisementData[advertisementData.length - 1];

  const activeAd = advertisementData.filter((ad) => ad.status === 1);
  const activeAnnouncement = announcementData.filter(
    (ad) => ad.is_inactive === 0
  );

  React.useEffect(() => {
    const paginationDetails: PaginationModel = {
      page: 1,
      limit: 100,
    };
    const filterModel: FilterModel = {
      paginationDetails: paginationDetails,
    };
    //dispatch(getAdvertisementList(filterModel));
    dispatch(getAnnouncementList(filterModel));
  }, []);
  // navigate
  let navigate = useNavigate();
  return (
    <>
      <Container fluid>
            <ProfileSummary currentUser={currentUser} affiliate={affiliate} />
        {/* <BannerCard
          advertisementData={activeAd[0]}
          announcementData={activeAnnouncement[0]}
        /> */}
      </Container>
    </>
  );
};

export default DashboardPage;
