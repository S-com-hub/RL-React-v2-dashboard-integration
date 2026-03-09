import * as Yup from "yup";
import { LandingPageModel } from "../../../shared/model/LandingPageModel";
import { LandingPageEditorModel } from "../../../shared/model/LandingPageEditorModel";
import { AffiliateConfig } from "../../../constants/affiliate.constant";
import { numsOnly } from "../../../utils/TextFormat";

export interface LandingPageEditorForm extends LandingPageEditorModel { }

export const LandingPageEditorSchema = () => {
    return Yup.object({
        name: Yup.string().required("Please provide an Affiliate name"),
        affiliate_link: Yup.string().nullable().matches(/([a-zA-Z0-9#]+)*\/?(\?[a-zA-Z0-9-_]+)?$/,"Affiliate link is not valid"),
    })
}
