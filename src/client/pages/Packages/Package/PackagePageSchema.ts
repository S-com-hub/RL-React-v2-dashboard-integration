import * as Yup from "yup";

export interface FormPackageClient {
  community_photos?: boolean;
  community_name?: string;
  premium_hd_walkthrough_video?: string
  express_hd_walkthrough_video?: string
  zillow_walkthrough_video?: string
  special_instructions?: string
  room_name?: string
}

export const PackageClientSchema = Yup.object({
 
});
