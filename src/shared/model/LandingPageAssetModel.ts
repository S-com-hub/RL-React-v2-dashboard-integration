import { LandingPageAssetSource } from "../../enums/landing-page-asset-source.enum";
import { LandingPageAssetType } from "../../enums/landing-page-asset-type.enum";
import { AffiliateModel } from "../../admin/models/AffiliateModel";

export interface LandingPageAssetModel {
    id?: number;
    created_at?: Date;
    updated_at?: Date;
    name?: string;
    title?: string;
    source_type?: LandingPageAssetSource;
    relative_url?: string;
    asset_type?: LandingPageAssetType;
    props?: any;
    affiliate?: AffiliateModel;
}
