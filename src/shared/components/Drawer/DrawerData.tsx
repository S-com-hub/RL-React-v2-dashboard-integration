import { id } from "date-fns/locale";
import {
  ChatLeftTextFill,
  ClockHistory,
  PersonCircle,
  ArchiveFill,
  HouseFill,
  MegaphoneFill,
  Percent,
  PersonBoundingBox,
  PersonBadge,
  TagsFill,
  GeoAltFill,
  Clipboard2DataFill,
  Boxes,
  Shop,
  BoxSeam,
  Newspaper, HousesFill,
  WindowStack
} from "react-bootstrap-icons";

export const DrawerData = [
  {
    title: "My Dashboard",
    path: "/dashboard",
    icon: <ChatLeftTextFill />,
  },
  // {
  //   title: "Order History",
  //   path: "/order-history",
  //   icon: <ClockHistory />,
  // },
  {
    title: "Update Profile",
    path: "/update-profile",
    icon: <PersonCircle />,
  },
  // {
  //   title: "Inventory",
  //   path: "/pick-up",
  //   icon: <Clipboard2DataFill />,
  // },

  {
  title: "My Inventory",
  path: "/my-inventory",
  icon: <Clipboard2DataFill />,
  },
  {
    title: "Become an Affiliate!",
    path: "/register-affiliate",
    icon: <PersonBadge />,
  },
  {
    title: "Referrals & Credits",
    path: "/affiliate-dashboard",
    icon: <PersonBadge />,
  }
];

export const DrawerAffiliateData = [
  {
    title: "Home",
    id: "home",
    path: "/affiliates/dashboard",
    icon: <HouseFill />,
  },
  {
    title: "Update Profile",
    id: "profile",
    path: "/affiliates/profile",
    icon: <PersonCircle />,
  },
];

export const DrawerAdminData = [
  {
    title: "Home",
    id: "home",
    path: "admin-dashboard",
    icon: <HouseFill />,
  },

  {
    title: "Advertisement",
    id: "advertisement",
    path: "/admin/advertisements",
    icon: <Newspaper />,
  },

  {
    title: "Discount Codes",
    id: "discountCodes",
    path: "/admin/discount-codes",
    icon: <Percent />,
  },
  {
    title: "Distance Charges",
    id: "distanceCharges",
    path: "/admin/distance-charges",
    icon: <GeoAltFill />,
  },
  {
    title: "Customers",
    id: "managerUsers",
    path: "/admin/manage-users",
    icon: <PersonBoundingBox />,
  },
  {
    title: "Affiliates",
    id: "manageAffiliates",
    path: "/admin/manage-affiliates",
    icon: <PersonBadge />
  },
  {
    title: "Listings",
    id: "manageListings",
    path: "/admin/listings",
    icon: <HousesFill />
  },
  {
    title: "Package Manager",
    id: "managerPackages",
    path: "/admin/manage-packages",
    icon: <BoxSeam />,
  },
  {
    title: "Service Manager",
    id: "managerServices",
    path: "/admin/manage-services",
    icon: <Boxes />,
  },

  {
    title: "Landing Page Manager",
    id: "landingPageManager",
    path: "/admin/manage-landing-pages",
    icon: <WindowStack />,
  },

  {
    title: "Announcement",
    id: "announcement",
    path: "/admin/announcements",
    icon: <MegaphoneFill />,
  },

  {
    title: "Update My Profile",
    id: "adminUpdateProfile",
    path: "/admin/admin-update/",
    icon: <PersonCircle />,
  },

 
];
