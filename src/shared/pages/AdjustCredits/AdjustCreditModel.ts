export interface AdjustCreditModel {
    currentCreditBalance?: number; // Current credit balance
    creditAdjustment?: number; // Amount to adjust the credits by. Positive or negative
    newCreditBalance?: number; // New credit balance after adjustment
    description?: string; // Description or reason for the adjustment
}

export default AdjustCreditModel;