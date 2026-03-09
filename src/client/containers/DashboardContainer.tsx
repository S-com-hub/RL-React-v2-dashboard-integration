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


const DashboardPage = React.lazy(
  () => import("../pages/Dashboard/DashboardPage")
);

const OrderHistoryPage = React.lazy(
  () => import("../pages/OrderHistory/OrderHistoryPage")
);

const PickUpPage = React.lazy(
  () => import("../pages/PickUpInventory/PickUpPage")
);

const MyInventory = React.lazy(
  () => import("../pages/MyInventory/MyInventoryPage")
);

const ManageListing = React.lazy(
  () => import("../components/ManageListing/ManageListing")
);

const FlyerPreview = React.lazy(
  () => import("../../client/pages/FlyerPreview/FlyerPreviewPage")
)

const RegisterCustomerAffiliatePage = React.lazy(
  () => import("../../client/pages/RegisterAffiliate/RegisterCustomerAffiliatePage")
)

const AffiliateDashboardPage = React.lazy(
  () => import("../../client/pages/AffiliateDashboard/AffiliateDashboardPage")
)

const LandingPageEditor = React.lazy(
  () => import("../../client/pages/LandingPageEditor/LandingPageEditor")
) 
const AppointmentsList = React.lazy(
  () => import("../pages/AppointmentsList/AppointmentPage")
) 

interface DashboardContainerProps {
  currentUser?: UserProfileModel;
  affiliate?: AffiliateModel;
  orderList: any[];
}

const DashboardContainer: React.FunctionComponent<DashboardContainerProps> = ({
  currentUser,
  affiliate,
  orderList,
}) => {
  const dispatch: Dispatch<any> = useDispatch();

  React.useEffect(() => {
    dispatch(getMarketList());
  }, []);

  const dashboardRoutes = (
    <React.Suspense
      fallback={
        <>
          <Spinner />
        </>
      }
    >
      <Routes>
        <Route
          path="/dashboard"
          element={[
            <DashboardPage key="dashboard" currentUser={currentUser} affiliate={affiliate}/>,
            <OrderHistoryPage key="orderHistory" orderList={orderList} />
          ]}
        />
        {/* <Route
          path="/order-history"
          element={<OrderHistoryPage orderList={orderList} />}
        /> */}
        <Route path="/pick-up" element={<PickUpPage />} />
        <Route path="/update-profile" element={<UpdateProfilePage />} />
        <Route path="/order-history/manage-listing/:id" element={<ManageListing />} />
        <Route path="/my-inventory" element={<MyInventory />} />
        {/*<Route path="/appointments-list" element={<AppointmentsList />} />*/}
        <Route path="/flyer-preview" element={<FlyerPreview />} />
        <Route path="/branded-photo-preview" element={<BrandedPhotoPreview/>} />
        <Route path="/register-affiliate" element={<RegisterCustomerAffiliatePage currentUser={currentUser} />} />
        <Route path="/affiliate-dashboard" element={<AffiliateDashboardPage currentUser={currentUser} affiliate={affiliate} />} />
        <Route path="/landing-page/:affiliateId" element={<LandingPageEditor currentUser={currentUser} />} />
      </Routes>
    </React.Suspense>
  );
  return (
    <>  
      <Header type="dashboard" />
      <DrawerLeft children={dashboardRoutes} />
    </>
  );
};

const mapStateToProps = createStructuredSelector({
  currentUser: selectCurrentUser,
  affiliate: selectAffiliate,
  advertisementData: selectAdvertisementList,
  orderList: selectOrdersList,
});

export default withRouter(connect(mapStateToProps)(DashboardContainer));
