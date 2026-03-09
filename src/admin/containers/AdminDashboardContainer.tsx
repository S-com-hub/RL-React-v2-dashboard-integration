import React from "react";
import { Route, Routes } from "react-router-dom";

// ui
import DrawerLeft from "../../shared/components/Drawer/Drawer";
import Header from "../../shared/components/Header/Header";
import AdminForm from "../pages/AdminDashboard/AdminForm";
import ManageUsersContainer from "./ManageUsersContainer";
import ManageAffiliatesContainer from "./ManageAffiliatesContainer";
import ListingsContainer from "./ListingsContainer";
import LandingPageList from "../../shared/pages/Affiliate/LandingPageDesigner/LandingPageList";

const AdminDashboard = React.lazy(
  () => import("../pages/AdminDashboard/AdminDashboard")
);

const AdvertisementContainer = React.lazy(
  () => import("./AdvertisementContainer")
);
const AnnouncementContainer = React.lazy(
  () => import("./AnnouncementContainer")
);

const DiscountCodeContainer = React.lazy(
  () => import("./DiscountCodeContainer")
);

const DistanceChargesContainer = React.lazy(
  () => import("./DistanceChargeContainer")
);


const PackageContainer = React.lazy(() => import("./PackageContainer"));
const ServiceContainer = React.lazy(() => import("./ServicesContainer"));
const LandingPageContainer = React.lazy(() => import("../../shared/pages/Affiliate/LandingPageContainer"));
const UpdateAdminProfileContainer = React.lazy(() => import("./UpdateAdminProfileContainer"));

interface AdminDashboardContainerProps { }

interface AdminDashboardContainerState { }

class AdminDashboardContainer extends React.Component<
  AdminDashboardContainerProps,
  AdminDashboardContainerState
> {
  state = {};

  dashboardRoutes = (
    <Routes>
      <Route path="/admin-dashboard" element={<AdminDashboard />} />
      <Route path="/admin-dashboard/manage-admin/:id" element={<AdminForm />} />
      <Route path="/advertisements/*" element={<AdvertisementContainer />} />
      <Route path="/announcements/*" element={<AnnouncementContainer />} />
      <Route path="/discount-codes/*" element={<DiscountCodeContainer />} />
      <Route path="/manage-users/*" element={<ManageUsersContainer />} />
      <Route path="/manage-affiliates/*" element={<ManageAffiliatesContainer />} />
      <Route path={"/listings/*"} element={<ListingsContainer />} />
      <Route
        path="/distance-charges/*"
        element={<DistanceChargesContainer />}
      />
      <Route path="/manage-services/*" element={<ServiceContainer />} />
      <Route path="/manage-packages/*" element={<PackageContainer />} />
      <Route path="/manage-landing-pages" element={<LandingPageList />} />
      <Route path="/admin-update/*" element={<UpdateAdminProfileContainer />} />
    </Routes>
  );

  render() {
    return (
      <>
        <Header type="admin" />
        <DrawerLeft type="admin" children={this.dashboardRoutes} />
      </>
    );
  }
}

export default AdminDashboardContainer;
