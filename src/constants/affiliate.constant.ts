import { AffiliateTier } from '../enums/affiliate-tier.enum';
import { LandingPageAssetSource } from '../enums/landing-page-asset-source.enum';

export class TemplateBindingSpec {
    public bindingName: string;
    public title: string;
    public description: string;
    constructor(bindingName: string, title: string, description: string) {
        this.bindingName = bindingName;
        this.title = title;
        this.description = description;
    }
}
export class TemplateBindingSpecs {
    public bindings: TemplateBindingSpec[];
    constructor(bindings: TemplateBindingSpec[]) {
        this.bindings = [];
        bindings.forEach(b => {
            this.bindings[b.bindingName] = b;
        });
    }
    public getBindingSpec(bindingName: string): TemplateBindingSpec {
        return this.bindings[bindingName];
    }
}
export class TierSpec {
    public tier: AffiliateTier;
    public minOrders: number;
    public creditRate: number;
    constructor(
        tier: AffiliateTier,
        minOrders: number,
        creditRate: number
    ) {
        this.tier = tier;
        this.minOrders = minOrders;
        this.creditRate = creditRate;
    }
}

export class TierSpecs {
    public tiers: TierSpec[];
    constructor(tiers: TierSpec[]) {
        this.tiers = [];
        tiers.forEach(t => {
            this.tiers[t.tier] = t;
        });
    }
    public getTierSpec(tier: AffiliateTier): TierSpec | undefined {
        return this.tiers[tier];
    }
}

export interface AffiliateTierConfig {
    creditsPerOrder: number;
    referralThreshold: number;
}

export interface AffiliateTierConfigs {
    [key: string]: AffiliateTierConfig;
}

export interface LandingPageAssetSourceConfig {
    baseUrl: string;
}

export interface LandingPageAssetSourceConfigs {
    [key: string]: LandingPageAssetSourceConfig;
}

export interface AffiliateConfig {
    creditValue: number;
    orderThreshold: number;
    referralExpiry: number;
    discountThreshold: number;
    creditCap: number;
    baseUrl: string;
    defaultLandingPageName: string;
    orderNotificationLimit: number;
    bindings: TemplateBindingSpecs;
    tierConfigs: AffiliateTierConfigs;
    landingPageAssetSourceConfigs: LandingPageAssetSourceConfigs;
}

export const defaultAffiliateConfig : AffiliateConfig = {
    creditValue: 1.0, // $1 per credit
    orderThreshold: 150.0, // $150 minimum order value to earn credits
    referralExpiry: 365, // 365 days after first order
    discountThreshold: 15.0, // $15.00 maximum discount per order to receive credits
    creditCap: 100, // Maximum credits per affiliate
    orderNotificationLimit: 4, // Maximum order notifications per affiliate
    baseUrl: '/affiliate', // Base URL for affiliate links
    defaultLandingPageName: 'generic', // Default landing page for affiliate
    tierConfigs: {
        [AffiliateTier.normal]: { creditsPerOrder: 10, referralThreshold: 1 },
        [AffiliateTier.bronze]: { creditsPerOrder: 20, referralThreshold: 21 },
        [AffiliateTier.silver]: { creditsPerOrder: 30, referralThreshold: 51 },
        [AffiliateTier.gold]: { creditsPerOrder: 40, referralThreshold: 101 },
    },
    bindings: new TemplateBindingSpecs([
        new TemplateBindingSpec('link', 'Affiliate Link', 'The unique link for the affiliate to share with customers.'),
        new TemplateBindingSpec('creation_date', 'Affiliate Creation Date', 'The date when the affiliate was created.'),
        new TemplateBindingSpec('name', 'Affiliate Name', 'The name of the affiliate.'),
        new TemplateBindingSpec('email', 'Affiliate Email', 'The email address of the affiliate.'),
        new TemplateBindingSpec('phone', 'Affiliate Phone', 'The phone number of the affiliate.'),
        new TemplateBindingSpec('tier', 'Affiliate Tier', 'The tier of the affiliate based on their performance.'),
        new TemplateBindingSpec('status', 'Affiliate Status', 'The current status of the affiliate (active, inactive, etc.).'),
        new TemplateBindingSpec('referral_count', 'Referral Count', 'The number of referrals made by the affiliate.'),
        new TemplateBindingSpec('order_count', 'Order Count', 'The number of orders placed through the affiliate.'),
        new TemplateBindingSpec('credits_earned', 'Credits Earned', 'The total credits earned by the affiliate.'),
        new TemplateBindingSpec('credits_used', 'Credits Used', 'The total credits used by the affiliate.'),
        new TemplateBindingSpec('credits_pending', 'Credits Pending', 'The total credits pending for the affiliate.'),
        new TemplateBindingSpec('credit_balance', 'Credit Balance', 'The current credit balance of the affiliate.'),
        new TemplateBindingSpec('credit_cap', 'Credit Cap', 'The maximum credit limit for the affiliate.'),
        new TemplateBindingSpec('market_name', 'Market Name', 'The name of the market the affiliate belongs to.'),
        new TemplateBindingSpec('photo', 'Affiliate Photo', 'The photo of the affiliate.'),
        new TemplateBindingSpec('brokerage_logo', 'Affiliate Logo', "The logo of the affiliate's broker."),
        new TemplateBindingSpec('brokerage_name', 'Brokerage Name', "The name of the affiliate's brokerage."),
    ]),
    landingPageAssetSourceConfigs: {
        [LandingPageAssetSource.samples]: { baseUrl: "https://listerimages.s3.us-west-1.amazonaws.com/img/rl-samples" },
        [LandingPageAssetSource.affiliate]: { baseUrl: "https://listerdocs.s3.us-west-1.amazonaws.com/landing-page-assets"}
    }   
}
