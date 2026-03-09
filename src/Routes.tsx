import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Affiliate from "./admin/pages/ManageAffiliates/AffiliateForm";
import { LoginType } from "./enums/login-type.enum";
import AffiliateContainer from "./client/containers/AffiliateContainer";



const DashboardContainer = React.lazy(
  () => import("./client/containers/DashboardContainer")
);
const PackageContainer = React.lazy(
  () => import("./client/containers/PackageContainer")
);
const OrderSummaryContainer = React.lazy(
  () => import("./client/containers/OrderSummaryContainer")
);
const AdminDashboardContainer = React.lazy(
  () => import("./admin/containers/AdminDashboardContainer")
);

const LoggedOutPage = React.lazy(
  () => import("./shared/pages/LoggedOut/LoggedOutPage")
);

const ResetPasswordContainer = React.lazy(
  () => import("./client/containers/ResetPasswordContainer")
);

const AffiliateLinksContainer = React.lazy(
  () => import("./shared/pages/Affiliate/AffiliateLinksContainer")
);

const LandingPageContainer = React.lazy(
  () => import("./shared/pages/Affiliate/LandingPageContainer")
);

const RegisterPage = React.lazy(
  () => import("./shared/pages/Register/RegisterPage")
);

const RegisterAffiliatePage = React.lazy(
  () => import("./client/pages/RegisterAffiliate/RegisterAffiliatePage")
);

const InnerContent = React.lazy(
  () => import("./shared/containers/InnerContent/InnerContent")
);
const ProtectedRoutes = React.lazy(
  () => import("./shared/containers/ProtectedRoutes/ProtectedRoutes")
);
const PublicRoutes = React.lazy(
  () => import("./shared/containers/PublicRoutes/PublicRoutes")
);

const LoginPage = React.lazy(() => import("./shared/pages/Login/Login"));

const PermissionDenied = React.lazy(
  () => import("./shared/pages/PermissionDenied/PermissionDenied")
);
const NotFound = React.lazy(() => import("./shared/pages/NotFound/NotFound"));

const PackageWordPressContainer = React.lazy(
  () => import("./client/containers/PackageContainerWordpress")
);
const ProductContainer = React.lazy(() => import("./client/containers/ProductContainer"));
const AddCreditCard = React.lazy(
  () => import("./shared/pages/AddCreditCard/AddCreditCard")
);

let replaceUrl = "/dashboard"
let user: any;
const _user = localStorage.getItem("user");
if (_user) {
  user = JSON.parse(_user);
}
if(user && !user.login_type) {
  // If login_type is not present in user object, it means the user object
  // is the version that existed prior to the implementation of affiliate logins.
  // We need to remove the user object and force the user to login again to 
  // get a proper version of the user object with login_type included.
  localStorage.removeItem("user");
  user = null;
}
if(user) {
  switch (user.login_type) {
    case LoginType.admin:
      replaceUrl = "/admin/admin-dashboard"
      break;
    case LoginType.customer:
      replaceUrl = "/dashboard"
      break
    case LoginType.affiliate:
      replaceUrl = "/affiliates/dashboard"
      break;
    default:
      break;
  }
}
const MainRoutes = () => (

  <Routes >
    {/** Protected Routes */}
    <Route path="/" element={<ProtectedRoutes />}>
      <Route path="/" element={<InnerContent />}>
        <Route path="/" element={<Navigate replace to={replaceUrl} />} />
        <Route path="/*" element={<DashboardContainer />} />
        <Route path="/pricing/*" element={<PackageContainer />} />
        <Route path="/affiliates/*" element={<AffiliateContainer />} />
        <Route path="/order-summary/*" element={<OrderSummaryContainer />} />
        <Route
          path="admin"
          element={
            <ProtectedRoutes roleRequired={["admin", "super_admin", "owner"]} />
          }
        >
          <Route path="/admin/*" element={<AdminDashboardContainer />} />
        </Route>
      </Route>
    </Route>

    {/** Public Routes */}
    <Route path="/" element={<PublicRoutes />}>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/logged-out" element={<LoggedOutPage />} />
      <Route path="/reset-password/*" element={<ResetPasswordContainer />} />
      <Route path="/affiliate/register" element={<RegisterAffiliatePage />} />
      <Route path="/affiliate/landing-page/*" element={<LandingPageContainer />} />
      <Route path="/affiliate/*" element={<AffiliateLinksContainer />} />
    </Route>

    {/** Permission denied route */}
    <Route path="/denied" element={<PermissionDenied />} />
    <Route path="/not-found" element={<NotFound />} />
    <Route path="/package-price-wordpress" element={<PackageWordPressContainer />} />
    <Route path="/product-price-wordpress" element={<ProductContainer />} />
    <Route path="/add-credit-card" element={<AddCreditCard />} />
  </Routes>
);

export default MainRoutes;
