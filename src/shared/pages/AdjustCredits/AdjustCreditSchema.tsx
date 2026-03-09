import * as Yup from 'yup'
import { AdjustCreditModel } from './AdjustCreditModel'

export interface AdjustCreditForm extends AdjustCreditModel {}

export const AdjustCreditSchema = () => Yup.object().shape({
    creditAdjustment: Yup.number()
        .required('Credit adjustment is required'),
    newCreditBalance: Yup.number()
        .required('New credit balance is required'),
    description: Yup.string()
        .optional()
})