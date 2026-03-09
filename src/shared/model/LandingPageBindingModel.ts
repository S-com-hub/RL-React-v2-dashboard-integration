import { TemplateBindingModel } from './TemplateBindingModel';
import { LandingPageComponentBindingModel } from './LandingPageComponentBindingModel';
import { AffiliatePublicModel } from '../../admin/models/AffiliateModel';
import { LandingPageModel } from './LandingPageModel';

export interface LandingPageBindingModel {
    id?: number;
    affiliate?: AffiliatePublicModel;
    landing_page?: LandingPageModel;
    component_bindings?: LandingPageComponentBindingModel[];
}
