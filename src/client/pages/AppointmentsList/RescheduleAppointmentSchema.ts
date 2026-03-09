import * as Yup from "yup";

// export interface FormPropertyDetail extends PropertyDetailModel {}

export const RescheduleAppointmentSchema = Yup.object().shape({

    access_access_date: Yup.string().when('$showReScheduleValid', {
        is: true,
        then: Yup.string().required(
            "Appt. Date is required"),
        otherwise: Yup.string()

    }),
    access_access_time_choice_1: Yup.string().when('$showReScheduleValid', {
        is: true,
        then: Yup.string().required(
            "Desired time is required"),
        otherwise: Yup.string()

    }),
    access_access_time_choice_2: Yup.string().when('$showReScheduleValid', {
        is: true,
        then: Yup.string().required(
            "Desired time is required"),
        otherwise: Yup.string()

    }),
});
