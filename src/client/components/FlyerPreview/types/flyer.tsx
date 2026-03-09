import { Ref } from "react";

export interface Flyer {
  data: {
    listing: any,
    customer: any,
    photos: any,
    description: string,
    primary_color: any,
    secondary_color: any,
    show_co_lister: boolean,
    selected_template: string,
    marketing_alt_secondary: any,
    show_license_number: boolean,
    asset_photos: any
  };
  saveAction: (ref: Ref<any>, saveName) => void;
  onEdit: (template: string) => void;
  flyerScale: number;
}

export interface IFlyerPhoto {
  url: string,
  base64: string|null,
  type?:string
}

export interface CustomerFlyerData {
  name: string,
  email: string,
  website: string,
  license_number: string,
  phone: number,
  brokerage_logo: IFlyerPhoto|string,
  headshot_logo: IFlyerPhoto|string,
  marketing_primary_color: string,
  marketing_secondary_color: string,
  marketing_alts: any
}
export interface FlyerData {
  listing: {
    address: string,
    city: string,
    state: string,
    zip_code: number,
    price: number,
    beds: number,
    baths: number,
    square_footage: number,
    marketing_alt: number|null
  },
  customer: CustomerFlyerData,
  description: string,
  photos: {
    main: IFlyerPhoto,
    secondary: IFlyerPhoto[]
  },
  coLister?: CustomerFlyerData,
  show_co_lister: boolean,
  primary_color: any,
  secondary_color: any,
  selected_template: string,
  marketing_alt_secondary: any,
  show_license_number: boolean,
  asset_photos: any
}