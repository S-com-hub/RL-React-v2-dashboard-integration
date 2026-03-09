import * as Yup from 'yup'
import { ApplyCreditModel } from './ApplyCreditModel'

export interface ApplyCreditForm extends ApplyCreditModel {}

export const ApplyCreditSchema = Yup.object().shape({
})