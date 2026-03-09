import * as Yup from "yup";
import { LandingPageModel } from "./LandingPageModel";
import { AffiliateConfig } from "../../constants/affiliate.constant";
import { numsOnly } from "../../utils/TextFormat";
import { de } from "date-fns/locale";

export interface LandingPageForm extends LandingPageModel { }

export const LandingPageSchema = () => {
    return Yup.object({
        name: Yup.string()
            .required("Please provide a landing page name")
            .matches(/^[a-z0-9][a-z0-9-_]*$/, "Landing page name is not valid"),
        title: Yup.string().required("Please provide a landing page title"),
        description: Yup.string().nullable(),
    })
}
