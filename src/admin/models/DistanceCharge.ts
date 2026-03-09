export interface DistanceChargeModel {
  market?: string;
  agent?: any;
  brokerage?: any;
  recurring?: boolean;
  zip_code?: string;
  currentPrice?: number;
  newPrice?: number;
  onBehalf?:any
}
