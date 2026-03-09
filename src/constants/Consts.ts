import { ProductCodes } from "../shared/enums/product-code";

//GLOBAL INTERFACES
export interface SelectOption {
  value: string;
  label: string;
  fillColor?: string;
}

//GLOBAL DROP DOWNS
export const accessOptions: SelectOption[] = [
  { value: "meet_agent", label: "Meet Agent at Property" },
  { value: "meet_occupant", label: "Meet Occupant at Property" },
  { value: "construction", label: "Construction Lockbox" },
  { value: "supra", label: "Supra Lockbox" },
  { value: "sentry", label: "Sentri Lock" },
  { value: "door", label: "Door Code" },
  { value: "other", label: "Other" },
];
export const postInstallday: SelectOption[] = [
  { value: 'Same Day as Other Services', label: 'Same Day as Other Services' },
  { value: 'Different Day', label: 'Different Day' }
]

export const propTypeOptions: SelectOption[] = [
  { value: "single_family", label: "Single Family" },
  { value: "condo", label: "Condo/Townhouse" },
  { value: "land", label: "Land/Lot" },
];
export const postColors: SelectOption[] = [
  { value: "white", fillColor: "#dcdcdc", label: "White" },
  { value: "black", fillColor: "black", label: "Black" },
  { value: "red", fillColor: "red", label: "Red" },
  { value: "orange", fillColor: "orange", label: "Orange" },
  { value: "green", fillColor: "green", label: "Green" },
  { value: "blue", fillColor: "blue", label: "Blue" },
];
export const riderOptions = [
  { value: "forSale", label: "For Sale" },
  { value: "forLease", label: "For Lease" },
  { value: "sold", label: "Sold" },
  { value: "comingSoon", label: "Coming Soon" },
];
export const behalfOfOptions = [
  { value: "agent", label: " Agent" },
  { value: "brokerage", label: "Brokerage" },
  { value: "owner", label: "Owner" },
  { value: "title-company", label: "TitleCompany" },
];
export const primaryContactOptions = [
  { value: "agent", label: " Contact Agent" },
  { value: "assistant", label: "Contact Assistant/TC" },
  { value: "occupant", label: "Contact Occupant" },
  ,
];
export const yesNoOptions = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

export const mlsOptions = [
  { value: "myself", label: "Myself" },
  { value: "other agent", label: "Other Agent" },
];


export const trueFalseOptions = [
  { value: true, label: "True" },
  { value: false, label: "False" },
];
export const yesNoMapOptions = [
  { value: "yes", label: " Yes, the location above is correct" },
  { value: "no", label: "No, the location above is not correct" },
];

export const printOptions = [
  {
    value: "no_printing_needed",
    label: "No Printing Needed (Printable PDFs Emailed)",
  },
  {
    value: "print_and_deliver",
    label: "Print & deliver 50 Flyers and/or Door Hangers $50",
  },
];

export const dayTimeOptions = [
  { value: "8am-10am", label: "8am-10am" },
  { value: "10am-12pm", label: "10am-12pm" },
  { value: "12pm-2pm", label: "12pm-2pm" },
  { value: "2pm-Dusk", label: "2pm-Dusk" },
  { value: "anytime", label: "Anytime" },
];
export const months = [
  { value: "01", label: "Jan" },
  { value: "02", label: "Feb" },
  { value: "03", label: "Mar" },
  { value: "04", label: "Apr" },
  { value: "05", label: "May" },
  { value: "06", label: "Jun" },
  { value: "07", label: "Jul" },
  { value: "08", label: "Aug" },
  { value: "09", label: "Sep" },
  { value: "10", label: "Oct" },
  { value: "11", label: "Nov" },
  { value: "12", label: "Dec" },
];
export const appointmentConfirmationOptions = [
  { value: "fbon", label: "Book next available time" },
  { value: "fbot", label: "Text" },
  { value: "fboe", label: "Email" },
  { value: "fbop", label: "Call" },
];

export const acceptTerms = [
  { value: "true", label: "I agree to terms of service." },
];

export const agentSignOptions = [{ value: "true", label: "Add Agent's Sign" }];
export const agentWillInstallSignOptions = [
  { value: "true", label: "Agent will install own sign" },
];

export const rentSaleOptions = [
  { value: "sale", label: "For Sale" },
  { value: "rent", label: "For Rent" },
];

export const riderOptionsRadio = [
  {
    value: "top",
    label: "On top of sign",
  },
  { value: "below", label: "Below sign" },
];

export let mslEntryOptions = [
  { value: "myself", label: "Myself" },
  { value: "other", label: "Other Agent" },
];

export const mslType = [
  {
    value: "full",
    label: "Full MLS Entry",
  },
  { value: "description", label: "Description Only" },
  { value: "photo", label: "Upload Photos Only" },
];

export const contactType = [
  { value: "Assistant/TC", label: "Assistant/TC" },
  { value: "Other Agent", label: "Other Agent" },
  { value: "Owner", label: "Owner" },
  { value: "Tenant", label: "Tenant" },
];
export const rememberPayment = [
  { value: "true", label: "Remember payment method for future use" },
];

export const creditCardOptions = [
  { value: false, label: " Existing Credit Card" },
  { value: true, label: "New Credit Card" },
];
export const creditCardOptionsModal = [{ value: false, label: "" }];

export const serviceChargeTypesOptions = [
  { value: "sqftRange", label: "Sq Ft Range" },
  { value: "flatRate", label: "Flat Rate" },
  { value: "perPhoto", label: "Each" },
];

export const serviceTimeOptions = [
  { value: "sqftRange", label: "Sq Ft Range" },
  { value: "flatRate", label: "Flat Rate" }
]

export enum ChargeType {
  SQ_FT_RANGE = "Sq Ft Range",
  FLAT_RATE = "Flat Rate",
  PER_PHOTO = "Each"
}

export const onBehalfTypesOptions = [
  { value: "brokerage", label: "Brokerage" },
  { value: "agent", label: "Agent" },
  { value: "title-company", label: "Title Company" },
];

export const preferenceTypesOptions = [
  { value: "above-sign", label: "Install above sign" },
  { value: "below-sign", label: "Install below sign" },
];

export const onBehalfTypesOptionsWithoutTC = [
  { value: "brokerage", label: "Brokerage" },
  { value: "agent", label: "Agent" },
];
export const onBehalfTypesOptionsDistanceCharge = [
  { value: "brokerage", label: "Brokerage" },
  { value: "agent", label: "Agent" },
];

export const refByOptions = [
  // { value: "agent", label: "Another Agent" },
  // { value: "broker", label: "Broker" },
  // { value: "empireWestTitleAgency", label: "Empire West Title Agency" },
  { value: "none", label: "None" },
  { value: "otherAgent", label: "Other Agent" },
  { value: "titleRep", label: "Title Rep" },
  { value: "realProducers", label: "Real Producers" },
  { value: "googleSearch", label: "Google Search" },
  { value: "Facebook/IG", label: "Facebook/IG" },
  { value: "Ryan Robson", label: "Ryan Robson" },
  { value: "Brandon Ray", label: "Brandon Ray" },
  { value: "Paul Schween", label: "Paul Schween" },
  { value: "Tanner Peck", label: "Tanner Peck" },
  { value: "Braeden Foster", label: "Braeden Foster" },
];

export const serviceTypeOptions = [
  { value: 1, label: "Photography" },
  { value: 2, label: "Videography" },
  { value: 3, label: "Luxury" },
  { value: 4, label: "Other" },
  { value: 5, label: "Drone" },
];

export const intentTypeOptions = [
  { value: "billing", label: "Billing" },
  { value: "service_completion", label: "Service Completion" },
  { value: "order_status", label: "Order Status" },
  { value: "web_leads", label: "Web Leads" },
  { value: "announcements", label: "Announcements" },
];

export const notificationTypeOptions = [
  { value: "primary", label: "Primary" },
  { value: "alternate", label: "Alternate" },
  { value: "home", label: "Home" },
  { value: "other", label: "Other" },
];

export const postSignLockBoxDateOptions = [
  { value: "postSign", label: "Install Post/Sign on Different Date" },
  {
    value: "postSignAndLockbox",
    label: "Install Post/Sign and Lockbox on Different Date",
  },
  { value: "lockBox", label: "Install LockBox on Different Date" },
];

export const productViewType: SelectOption[] = [
  { value: "image", label: "Gallery" },
  { value: "video", label: "Video" },
  { value: "text", label: "Text" },
  { value: "exURL", label: "External URL" },
];

export const announcementViewType: SelectOption[] = [
  { value: "info", label: "Info" },
  { value: "success", label: "Success" },
  { value: "danger", label: "Danger" },
  { value: "warning", label: "Warning" },
];
export const positionViewType = [
  { value: 1, label: "Left" },
  { value: 2, label: "Center" },
  { value: 3, label: "Right" },
];

// ----------------------------Product Codes----------------------------//
export const productCodes: any = {
  WIND_CHAIN: "wind_chain",
};

export const emailTypes: any = [
  { value: "primary", label: "primary", disable: false },
  { value: "alternative", label: "alternative", disable: false },
];

export const counterAddons = [
  ProductCodes.H_FRAME_LUX,
  ProductCodes.STANDARD_POST,
  ProductCodes.OVER_THE_WALL,
  ProductCodes.VIRTUAL_STAGING,
  ProductCodes.VIRTUAL_TWILIGHT,
  ProductCodes.PRINTED_MARKETING_FLYERS,
  ProductCodes.DRONE_LOT_LINES,
  ProductCodes.DRONE_VIDEO_LOT_LINES
];

export const videoAddons = [
  ProductCodes.ZILLOW_WALKTHROUGH_VIDEO,
  ProductCodes.SOCIAL_MEDIA_REEL,
  ProductCodes.EXPRESS_HD_WALKTHROUGH_VIDEO,
  ProductCodes.PREMIUM_HD_WALKTHROUGH_VIDEO,
];

export const marketingAddons = [
  ProductCodes.BRANDED_FLYER_STANDARD,
  ProductCodes.BRANDED_FLYER_MODERN,
  ProductCodes.BRANDED_PHOTOS_MODERN,
  ProductCodes.BRANDED_PHOTOS_STANDARD,
  ProductCodes.PRINTED_FLYERS_DELIVER,
  ProductCodes.PRINTED_FLYERS_RL_OFFICE,
];
export const subVideoAddons = [
  ProductCodes.PREMIUM_WALKTHROUGH_VERTICAL_REEL,
  ProductCodes.PREMIUM_WALKTHROUGH_HORIZONTAL_VIDEO,
  ProductCodes.PREMIUM_WALKTHROUGH_VERTICAL_HORIZONTAL,
  ProductCodes.EXPRESS_WALKTHROUGH_VERTICAL_REEL,
  ProductCodes.EXPRESS_WALKTHROUGH_HORIZONTAL_VIDEO,
  ProductCodes.EXPRESS_WALKTHROUGH_VERTICAL_HORIZONTAL,
];

export const itemNamesMM = ["Banner", "Flyer", "Door", "Layout"];
export const postTypesOnlyToCheck = [
  ProductCodes.INSTALL_SIGN_ONLY,
  ProductCodes.INSTALL_RIDER_ONLY,
  ProductCodes.INSTALL_LOCKBOX_ONLY,
];

export const postTypesToCheck = [
  ProductCodes.H_FRAME_LUX,
  ProductCodes.STANDARD_POST,
  ProductCodes.OVER_THE_WALL,
];
export const invTypesToCheckChargeForOne = [
  ProductCodes.INSTALL_SIGN_ONLY,
  ProductCodes.INSTALL_RIDER_ONLY,
  ProductCodes.INSTALL_LOCKBOX_ONLY,
];

export const optionsToCheck = ["sign", "rider", "lockbox"];

export const inventoryLists = {
  post: "signList",
  rider: "riderList",
  lockbox: "lockboxList",
};
export const hues = [
  {
    value: "vivid",
    label: "Vivid Sky",
    image_url:
      "https://listerimages.s3.us-west-1.amazonaws.com/img/rl-samples/VirtualTwilightSkySamples/Vivid.jpg",
  },
  {
    value: "calm",
    label: "Calm Sky",
    image_url:
      "https://listerimages.s3.us-west-1.amazonaws.com/img/rl-samples/VirtualTwilightSkySamples/Calm.jpg",
  },
  {
    value: "warm",
    label: "Warm Sky",
    image_url:
      "https://listerimages.s3.us-west-1.amazonaws.com/img/rl-samples/VirtualTwilightSkySamples/Warm1.jpg",
  },
];

export const themes = [
  {
    value: "industrial_contemporary",
    label: "Industrial Contemporary",
    image_url:
      "https://listerimages.s3.us-west-1.amazonaws.com/img/rl-samples/VirtualStagingSamples/Industrial+Contemporary.jpg",
  },
  {
    value: "cottage",
    label: "Cottage",
    image_url:
      "https://listerimages.s3.us-west-1.amazonaws.com/img/rl-samples/VirtualStagingSamples/Cottage.jpeg",
  },
  {
    value: "traditional",
    label: "Traditional",
    image_url:
      "https://listerimages.s3.us-west-1.amazonaws.com/img/rl-samples/VirtualStagingSamples/Traditional.jpg",
  },
  {
    value: "farmhouse",
    label: "Farmhouse",
    image_url:
      "https://listerimages.s3.us-west-1.amazonaws.com/img/rl-samples/VirtualStagingSamples/Modern+Farmhouse.jpeg",
  },
  {
    value: "rustic_contemporary",
    label: "Rustic Contemporary",
    image_url:
      "https://listerimages.s3.us-west-1.amazonaws.com/img/rl-samples/VirtualStagingSamples/Rustic+Contemporary.jpeg",
  },
];

export const lockboxTypes = [
  {
    value: "supra",
    label: "Supra",
    image_url:
      "https://encrypted-tbn2.gstatic.com/images?q=tbn:ANd9GcRZUMed4yQrzcZbXxbR61qSb1ZsNwiLsENmWI5NgtAS4Ejw7-0l",
  },
  {
    value: "construction",
    label: "Construction",
    image_url: "https://listerimages.s3.us-west-1.amazonaws.com/img/placeholders/construction_lockbox.png",
  },
  {
    value: "sentri",
    label: "Sentri",
    image_url: "https://listerimages.s3.us-west-1.amazonaws.com/img/placeholders/construction_lockbox.png",
  },
];

export const allMarketingAddons = [
  ProductCodes.FLYER,
  ProductCodes.BRANDED_FLYER_STANDARD,
  ProductCodes.BRANDED_FLYER_MODERN,
  ProductCodes.BRANDED_PHOTOS,
  ProductCodes.BRANDED_PHOTOS_MODERN,
  ProductCodes.BRANDED_PHOTOS_STANDARD,
  ProductCodes.PRINTED_FLYERS,
  ProductCodes.PRINTED_FLYERS_DELIVER,
  ProductCodes.PRINTED_FLYERS_RL_OFFICE,
  ProductCodes.SINGLE_PROPERTY_WEBSITE,
  ProductCodes.VIRTUAL_TOUR,
];

export const Occupancy = [
  { value: "owner", label: "Owner" },
  { value: "vacant", label: "Vacant" },
  { value: "tenant", label: "Tenant" },
];


export const marketDetails = {
  3: {
    name: 'Phoenix',
    phoneNumber: '(480) 999-0911',
    email: 'info@rocketlister.com'
  },
  16: {
    name: 'Denver',
    phoneNumber: '(720) 310-8150',
    email: 'denver@rocketlister.com'
  },
  4: {
    name: 'Las Vegas',
    phoneNumber: '(702) 509-1512',
    email: 'vegas@rocketlister.com'
  },
  6: {
    name: 'Tucson',
    phoneNumber: '(520) 201-4001',
    email: 'tucson@rocketlister.com'
  }
};

export const webAssets = {
  'eoh-logo': 'https://listerimages.s3.us-west-1.amazonaws.com/icons/eoh-logo.png',
  'mls-clear': 'https://listerimages.s3.us-west-1.amazonaws.com/icons/MLS-clear.png',
  'bed-icon': 'https://listerimages.s3.us-west-1.amazonaws.com/icons/FlyerAssets/bed_icon.png',
  'bath-icon': 'https://listerimages.s3.us-west-1.amazonaws.com/icons/FlyerAssets/bath_icon.png',
  'sqft-icon': 'https://listerimages.s3.us-west-1.amazonaws.com/icons/FlyerAssets/sq_ft_icon.png',
}

export const brandedPhotoOverlays = {
  default: 'https://listerimages.s3.us-west-1.amazonaws.com/icons/BrandedPhotoAssets/banner_1_transparent_primary_color_full.png',
  // colister: 'https://listerimages.s3.us-west-1.amazonaws.com/icons/BrandedPhotoAssets/co_lister_banner_colorless.png'
  colister:"https://listerimages.s3.us-west-1.amazonaws.com/icons/BrandedPhotoAssets/co_lister_banner_no_icons.png"
}

export const productsServiceIds = {
  installation: 476,
  removal: 480,
  rl_removal: 481
};
export const types = ['sign', 'rider', 'lockbox', 'post', 'flyer_tube', 'flyer_box', 'windchain'];
export const itemsTypes = ['rider', 'sign', 'Supra', 'Construction', 'SentriLock'];
export const transferKeyOptions = [
  { value: "Supra Lockbox", label: "Supra Lockbox" },
  { value: "none", label: "None" },
  { value: "Other", label: "Other" }
];
export const transferFromOptions = [
  { value: "Construction Lockbox", label: "Construction Lockbox" },
  { value: "Occupant", label: "Occupant" },
  { value: "Agent", label: "Agent" },
  { value: "Electric Panel", label: "Electric Panel" },
  { value: "Other", label: "Other" }
];