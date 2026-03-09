import * as Yup from 'yup'
import { TransferCreditModel } from './TransferCreditModel'

export interface TransferCreditForm extends TransferCreditModel {}

export const TransferCreditSchema = (maxValue: number) => Yup.object().shape({
    transferredCredits: Yup.number()
        .required('Transferred credits is required')
        .min(1, 'Transferred credits must be at least 1')
        .max(maxValue, `Transferred credits must not exceed ${maxValue}`)
    ,
    receivingAgent: Yup.object().shape({
        label: Yup.string().required('Receiving agent is required'),
        value: Yup.string().required('Receiving agent is required'),
    })
})