import React, {Dispatch} from "react";
import { Route, Routes } from "react-router-dom";
import { withRouter } from "../../hoc/withRouter/withRouter";
import { useDispatch, useSelector } from "react-redux";
// redux
import { connect } from "react-redux";
import { createStructuredSelector } from "reselect";
import { selectCurrentUser, selectAffiliate } from "../../redux/auth/auth.selectors";
import { selectAdvertisementList } from "../../redux/advertisemnet/advertisment.selectors";
import { selectOrdersList } from "../../redux/order/order.selector";
// ui
import Spinner from "../../shared/components/Spinner/Spinner";
import DrawerLeft from "../../shared/components/Drawer/Drawer";
import Header from "../../shared/components/Header/Header";
// model
import { UserProfileModel } from "../../shared/model/UserProfile";
import { AffiliateModel } from "../../admin/models/AffiliateModel";
import { AdvertisementModel } from "../../shared/model/Advertisement";
import UpdateProfilePage from "../pages/UpdateProfile/UpdateProfilePage";
import BrandedPhotoPreview from "../components/BrandedPhotoPreview/BrandedPhotoPreview";
import { getMarketList } from "../../redux/market/market.actions";
import { LoginType } from "../../enums/login-type.enum";
import DashboardContainer from "./DashboardContainer";
import AffiliateProfilePage from "../pages/AffiliateProfile/AffiliateProfilePage";

const AffiliateDashboardPage = React.lazy(
  () => import("../../client/pages/AffiliateDashboard/AffiliateDashboardPage")
)

const LandingPageEditor = React.lazy(
  () => import("../../client/pages/LandingPageEditor/LandingPageEditor")
) 

interface AffiliateContainerProps {
  affiliate?: AffiliateModel;
}

const AffiliateContainer: React.FunctionComponent<AffiliateContainerProps> = ({
  affiliate,
}) => {
  const dispatch: Dispatch<any> = useDispatch();

  React.useEffect(() => {
    dispatch(getMarketList());
  }, []);

  const affiliateRoutes = (
    <React.Suspense
      fallback={
        <>
          <Spinner />
        </>
      }
    >
      <Routes>
        <Route path="/profile" element={<AffiliateProfilePage affiliate={affiliate} />} />
        <Route path="/dashboard" element={<AffiliateDashboardPage currentUser={null} affiliate={affiliate} />} />
        <Route path="/landing-page/:affiliateId" element={<LandingPageEditor currentUser={null} />} />
      </Routes>
    </React.Suspense>
  );
  return (
    <>  
      <Header type="affiliate" />
      <DrawerLeft type={LoginType.affiliate} children={affiliateRoutes} />
    </>
  );
};

const mapStateToProps = createStructuredSelector({
  currentUser: selectCurrentUser,
  affiliate: selectAffiliate,
});

export default withRouter(connect(mapStateToProps)(AffiliateContainer));
