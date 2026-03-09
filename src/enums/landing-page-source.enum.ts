export enum LandingPageSource {
    stock = 'stock',
    builderio = 'builderio'    
}

export function LandingPageSourceLabel(source: LandingPageSource): string {
    switch (source) {
        case LandingPageSource.stock:
            return "Stock";
        case LandingPageSource.builderio:
            return "Builder.io";
        default:
            return "Unknown";
    }
}