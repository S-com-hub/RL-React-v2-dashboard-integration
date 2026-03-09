import * as Yup from "yup";
import { AddOnModel } from "../../../shared/model/AddOn";

export interface FormServiceCount extends AddOnModel { }
export const ServiceCountSchema = Yup.object({
    name: Yup.mixed().required("Service is required"),

    time_unit: Yup.string().when('$index',
        {
            is: (value: number) => value === 2,
            then: Yup.string().required("Time unit is required"),
            otherwise: Yup.string().notRequired(),
        }),

    item_max: Yup.number().required("item max is required"),
    item_min: Yup.number().required("item min is required"),


    square_foot_range_time: Yup.string().when("time_unit", {
        is: "sqftRange",
        then: Yup.string().required("Time Sqft. range is required"),
        otherwise: Yup.string().notRequired(),
    }),
});
