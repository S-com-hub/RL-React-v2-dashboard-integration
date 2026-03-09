import { LandingPageBindingModel } from './LandingPageBindingModel';
import { LandingPageComponentModel } from './LandingPageComponentModel';

export interface LandingPageComponentBindingModel {
    id?: number;
    component?: LandingPageComponentModel;
    value?: string;
    props?: any;
    landing_page_binding?: LandingPageBindingModel
}
