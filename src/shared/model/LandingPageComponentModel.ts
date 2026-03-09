import { LandingPageComponentType } from "../../enums/landing-page-component-type.enum";

export interface LandingPageComponentModel {
    id?: number;
    name?: string;
    description?: string;
    component_type?: LandingPageComponentType;
    default_value?: string;
    props?: any;
}