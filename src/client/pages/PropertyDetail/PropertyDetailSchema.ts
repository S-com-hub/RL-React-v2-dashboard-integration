import * as Yup from "yup";
import { phoneRegExp, zipCodeExp } from "../../../utils/Validations";
import { PropertyDetailModel } from "../../model/PropertyDetail";
import { yupResolver } from "@hookform/resolvers/yup";

export interface FormPropertyDetail extends PropertyDetailModel { }

export const PropertyDetailSchema = Yup.object().shape({
  // access_gate_code_dropdown: Yup.string().notRequired(
  // ),
  access_gate_code_dropdown: Yup.string().when('$showServiceValidation', {
    is: true,
    then: Yup.string().required('Gate code selection is required'),
    otherwise: Yup.string()
  }),

  access_gate_code: Yup.string().when("access_gate_code_dropdown", {
    is: "yes",
    then: Yup.string().required("Gate Code is required"),
    otherwise: Yup.string().notRequired(),
  }),
  access_alarm_code_dropdown: Yup.string().when('$showSpecialService', {
    is: true,
    then: Yup.string().required('Alarm code selection is required'),
    otherwise: Yup.string()
  }),

  access_alarm_code: Yup.string().when("access_alarm_code_dropdown", {
    is: "yes",
    then: Yup.string().required("Alarm Code is required"),
    otherwise: Yup.string().notRequired(),
  }),
  mlsAndMMIncluded: Yup.bool(),
  prop_list_price: Yup.number().when('$mlsShow', {
    is: true,
    then: Yup.number().required('List Price is required').moreThan(1, 'Please enter a valid price'),
    otherwise: Yup.number().notRequired()
      .nullable() // Allow null or undefined values if the field is optional
      .transform((value, originalValue) =>
        String(originalValue).trim() === '' ? null : value
      )
  }),
  prop_beds: Yup.number().when('$mlsShow', {
    is: true,
    then: Yup.number()
      .positive("Beds Should be Positive")
      .required('Beds is required'),
    otherwise: Yup.number().notRequired()
      .nullable() // Allow null or undefined values if the field is optional
      .transform((value, originalValue) =>
        String(originalValue).trim() === '' ? null : value
      )
  }),
  prop_baths: Yup.number().when('$mlsShow', {
    is: true,
    then: Yup.number()
      .positive("Baths Should be Positive")
      .required('Baths is required '),
    otherwise: Yup.number().notRequired()
      .nullable() // Allow null or undefined values if the field is optional
      .transform((value, originalValue) =>
        String(originalValue).trim() === '' ? null : value
      )
  }),
  access_access_date: Yup.string().when('$showServiceValidation', {
    is: true,
    then: Yup.string().required('Appt. Date is required'),
    otherwise: Yup.string()
  }),

  occupancy: Yup.string().when('$showSpecialService', {
    is: true,
    then: Yup.string().required('occupancy is  required'),
    otherwise: Yup.string()
  }),
  access_access_time_choice_1: Yup.string().required(
    "Desired time is required"
  ),
  access_access_time_choice_2: Yup.string().required(
    "Desired time is required"
  ),

  // new contact validations
  order_only_contact: Yup.bool(),

  order_only_contact_name: Yup.string().when("order_only_contact", {
    is: true,
    then: Yup.string().required(" Contact name is required "),
    otherwise: Yup.string().notRequired(),
  }),
  order_only_contact_email: Yup.string().when("order_only_contact", {
    is: true,
    then: Yup.string().required(" Contact email is required "),
    otherwise: Yup.string().notRequired(),
  }),
  order_only_contact_phone: Yup.string()
    .matches(phoneRegExp, "Primary Contact Phone number is not valid")
    .when("order_only_contact", {
      is: true,
      then: Yup.string().required(" Contact phone is required "),
      otherwise: Yup.string().notRequired(),
    }),


  order_only_contact_type: Yup.string().when("order_only_contact", {
    is: true,
    then: Yup.string().required(" Contact type is required "),
    otherwise: Yup.string().notRequired(),
  }),

  send_appointment_confirmation: Yup.bool(),
  // appointment occupant validation
  contact_occupant_to_schedule: Yup.boolean(),
  send_appt_confirm_to_occupant: Yup.boolean(),
  occupant_name: Yup.string().when(['contact_occupant_to_schedule', 'send_appt_confirm_to_occupant', 'access_accessor'], {
    is: (contact_occupant_to_schedule, send_appt_confirm_to_occupant, access_accessor) =>
      contact_occupant_to_schedule || send_appt_confirm_to_occupant || access_accessor === 'meet_occupant',
    then: Yup.string().required('Occupant Name is required'),
    otherwise: Yup.string(),
  }),
  occupant_email: Yup.string().when(['contact_occupant_to_schedule', 'send_appt_confirm_to_occupant', 'access_accessor'], {
    is: (contact_occupant_to_schedule, send_appt_confirm_to_occupant, access_accessor) =>
      contact_occupant_to_schedule || send_appt_confirm_to_occupant || access_accessor === 'meet_occupant',
    then: Yup.string().required('Occupant Email is required'),
    otherwise: Yup.string(),
  }),
  occupant_phone: Yup.string().when(['contact_occupant_to_schedule', 'send_appt_confirm_to_occupant', 'access_accessor'], {
    is: (contact_occupant_to_schedule, send_appt_confirm_to_occupant, access_accessor) =>
      contact_occupant_to_schedule || send_appt_confirm_to_occupant || access_accessor === 'meet_occupant',
    then: Yup.string().required('Occupant Phone is required'),
    otherwise: Yup.string(),
  }),
  access_accessor: Yup.string().when('$showSpecialService', {
    is:true,
    then: Yup.string().required('Access Field is required'),
    otherwise: Yup.string().notRequired()
    .nullable()
    .transform((value, originalValue) =>
      String(originalValue).trim() === '' ? null : value
    )
  }),
  // lockbox
  lockbox_code: Yup.string().when("access_accessor", {
    is: "construction",
    then: Yup.string().required("Instructions are required"),
    otherwise: Yup.string().notRequired(),
  }),
  // supra
  access_cbs_code: Yup.string().when("access_accessor", {
    is: "supra",
    then: Yup.string().required("CBS Code is required"),
    otherwise: Yup.string().notRequired(),
  }),
  // sentry
  access_same_day_code: Yup.string().when("access_accessor", {
    is: "sentry",
    then: Yup.string().required("Same Day Code is required"),
    otherwise: Yup.string().notRequired(),
  }),
  access_door_code: Yup.string().when("access_accessor", {
    is: "door",
    then: Yup.string().required("Door Code is required"),
    otherwise: Yup.string().notRequired(),
  }),
  post_install_day: Yup.string().notRequired(),

  post_install_date: Yup.string().when('post_install_day', {
    is: 'Differnt Day',
    then: Yup.string().required('Post install date is required').nullable(),
    otherwise: Yup.string().notRequired().nullable()
  })
  ,

  // mls_sale_rent_option:Yup.string().required('Mls For Rent Or For Sale required')
  mls_sale_rent_option: Yup.string().when('$mlsShow', {
    is: true,
    then: Yup.string().required('Mls For Rent Or For Sale required'),
    otherwise: Yup.string().notRequired()
  }),

 key_transfer_dropdown: Yup.string().when('$showKeyTransfer', {
   is: true,
   then: Yup.string().required('Key Transfer is required')
 }),

 key_transfer_from_dropdown: Yup.string().when('key_transfer_dropdown', {
    is: (val: string) => val === 'Other' || val === 'Supra Lockbox',
    then: Yup.string().required('Key Transfer From is required'),
    otherwise: Yup.string().notRequired()
  }),

  key_transfer_other: Yup.string().when('key_transfer_dropdown', {
    is: 'Other',
    then: Yup.string().required('Key Transfer Other is required'),
    otherwise: Yup.string().notRequired()
  }),
  key_transfer_from_other: Yup.string().when('key_transfer_from_dropdown', {
    is: 'Other',
    then: Yup.string().required('Key Transfer From Other is required'),
    otherwise: Yup.string().notRequired()
  })
})