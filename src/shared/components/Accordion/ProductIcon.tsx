import { ProductCodes } from "../../enums/product-code";
import CameraIcon from "../Icons/Camera";
import ChairIcon from "../Icons/Chair";
import DroneIcon from "../Icons/Drone";
import FloorPlan2DIcon from "../Icons/FloorPlan2D";
import HouseIcon from "../Icons/House";
import MoonStarIcon from "../Icons/MoonStar";
import NotepadIcon from "../Icons/Notepad";
import PadlockIcon from "../Icons/Padlock";
import PlayIcon from "../Icons/Play";
import ZillowIcon from "../Icons/Zillow";

// Ensure this is defined in your environment variables
const REACT_APP_REDIRECT_URL_PORTFOLIO =
  process.env.REACT_APP_REDIRECT_URL_PORTFOLIO || "";

interface ProductData {
  icon?: React.ReactElement | string;
  urlHash?: string;
}

const productDataMap: { [key in ProductCodes]?: ProductData } = {
  [ProductCodes.UNLIMITED_PHOTOS]: {
    icon: <CameraIcon fill="rgb(14,116,190)" height="64px" width="64px" />,
    urlHash: "#tabs_desc_340_1",
  },
  [ProductCodes.COMMUNITY_PHOTOS]: {
    icon: <CameraIcon fill="blue" height="64px" width="64px" />,
    urlHash: "",
  },
  [ProductCodes.DRONE_PROPERTY_PHOTOS]: {
    icon: <DroneIcon fill="rgb(14,116,190)" height="72px" width="72px" />,
    urlHash: "#tabs_desc_340_3",
  },
  [ProductCodes.TWILIGHT_PHOTOS]: {
    icon: <MoonStarIcon fill="rgb(14,116,190)" height="64px" width="64px" />,
    urlHash: "#tabs_desc_340_2",
  },
  [ProductCodes.VIRTUAL_TWILIGHT]: {
    icon: <MoonStarIcon fill="rgb(242,110,33)" height="64px" width="64px" />,
    urlHash: "#tabs_desc_340_10",
  },
  [ProductCodes.VIRTUAL_STAGING]: {
    icon: <ChairIcon fill="rgb(242,110,33)" height="64px" width="64px" />,
    urlHash: "",
  },
  [ProductCodes.STANDARD_POST]: {
    icon: <CameraIcon fill="blue" height="64px" width="64px" />,
    urlHash: "",
  },
  [ProductCodes.DRONE_PROPERTY_VIDEOS]: {
    icon: <DroneIcon fill="rgb(242,110,33)" height="72px" width="72px" />,
    urlHash: "#tabs_desc_340_4",
  },
  [ProductCodes.DRONE_COMMUNITY_PHOTOS_W_VIDEO]: {
    icon: <DroneIcon fill="rgb(14,116,190)" height="72px" width="72px" />,
    urlHash: "",
  },
  [ProductCodes.DRONE_COMMUNITY_PHOTOS]: {
    icon: <DroneIcon fill="rgb(242,110,33)" height="72px" width="72px" />,
    urlHash: "",
  },
  [ProductCodes.DRONE_COMMUNITY_VIDEOS]: {
    icon: <DroneIcon fill="rgb(242,110,33)" height="72px" width="72px" />,
    urlHash: "#tabs_desc_340_5",
  },
  [ProductCodes.PREMIUM_MATTERPORT_3D_FLOOR_PLAN]: {
    icon: <CameraIcon fill="blue" height="64px" width="64px" />,
    urlHash: "",
  },
  [ProductCodes.EXPRESS_WALKTHROUGH_VERTICAL_REEL]: {
    icon: <CameraIcon fill="blue" height="64px" width="64px" />,
    urlHash: "",
  },
  [ProductCodes.ADVANCED_PHOTO_EDITING]: {
    icon: <CameraIcon fill="blue" height="64px" width="64px" />,
    urlHash: "",
  },
  [ProductCodes.EXPRESS_HD_WALKTHROUGH_VIDEO]: {
    icon: <HouseIcon fill="rgb(242,110,33)" height="64px" width="64px" />,
    urlHash: "#tabs_desc_340_6",
  },
  [ProductCodes.PREMIUM_HD_WALKTHROUGH_VIDEO]: {
    icon: <HouseIcon fill="rgb(14,116,190)" height="64px" width="64px" />,
    urlHash: "#tabs_desc_340_7",
  },
  [ProductCodes.ZILLOW_3D_TOUR]: {
    icon: <ZillowIcon fill="rgb(14,116,190)"  height="64px" width="64px" />,
    urlHash: "",
  },
  [ProductCodes.ZILLOW_WALKTHROUGH_VIDEO]: {
    icon: <PlayIcon fill="rgb(242,110,33)" height="64px" width="64px" />,
    urlHash: "",
  },
  [ProductCodes.FLOOR_PLAN_2D]: {
    icon: <FloorPlan2DIcon fill="rgb(14,116,190)" height="64px" width="64px" />,
    urlHash: "#tabs_desc_340_11",
  },
  [ProductCodes.MLS_ENTRY]: {
    icon: <NotepadIcon fill="rgb(14,116,190)" height="56px" width="64px" />,
    urlHash: "#tabs_desc_340_8",
  },
  [ProductCodes.INSTALL_LOCKBOX_ONLY]: {
    icon: <PadlockIcon fill="rgb(242,110,33)" height="64px" width="64px" />,
    urlHash: "",
  },
};

export const getProductData = (
  productCode: ProductCodes
): Partial<ProductData> => {
  return (
    productDataMap[productCode] || {
      icon: <HouseIcon fill="rgb(14,116,190)" height="64px" width="64px" />,
      urlHash: "",
    }
  );
};

export function getProductUrl(productCode: ProductCodes) {
  const { urlHash } = getProductData(productCode);
  return urlHash === ""
    ? REACT_APP_REDIRECT_URL_PORTFOLIO
    : `${REACT_APP_REDIRECT_URL_PORTFOLIO}${urlHash}`;
}
