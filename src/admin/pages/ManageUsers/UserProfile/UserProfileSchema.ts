import * as Yup from "yup";
import { UserProfileModel } from "../../../../shared/model/UserProfile";


export interface FormUserProfile extends UserProfileModel { }

export const UserProfileSchema = Yup.object({

});
