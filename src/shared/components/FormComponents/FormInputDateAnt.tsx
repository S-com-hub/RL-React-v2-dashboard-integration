import { Controller } from "react-hook-form";
import { FormInputProps } from "./FormInputProps";
import { DatePicker } from 'antd';
import React from "react";
import dayjs from "dayjs";

export const FormInputDateAnt = ({
  name,
  control,
  label,
  placeholder,
  type,
  className,
}: FormInputProps) => {

  const isPastDateDisabled = (current) => {
    // Disable dates that are before today and Sundays for "propDetail" type
    return ((type === "propDetail" ? current && current < dayjs().endOf('day') : current && current < dayjs().startOf('day'))) || (type === "propDetail" && (current.day() === 0));
  };

  const handleDateChange = (date, field) => {
    if (date) {
      const selectedDate = dayjs(date);
      const currentTime = dayjs();
      const isAfter4PM = currentTime.hour() >= 16;
      if (selectedDate.day() === 6) {
        if (isAfter4PM) {
          const nextMonday = selectedDate.add(2, 'day').startOf('day');
          field.onChange(nextMonday.toDate());
        }
      } else if (isAfter4PM) {
        const nextDay = selectedDate.add(1, 'day').startOf('day');
        field.onChange(nextDay.toDate());
      } else {
        field.onChange(date.toDate());
      }
    } else {
      field.onChange(null);
    }
  };

  return (
    <>
      <Controller
        name={name}
        control={control}
        render={({
          field,
          fieldState: { error },
        }) => {
          return (
            <>
              <span className="rl-calender-label">{label}</span>
              <DatePicker
                {...field}
                value={field.value ? dayjs(field.value) : null}
                onChange={(date) => handleDateChange(date, field)}
                status={error ? "error" : undefined}
                placeholder={placeholder}
                disabledDate={isPastDateDisabled}
                format="YYYY-MM-DD"
                style={{ width: '100%' }}
              />
              {error && <span className="rl-calender-error" style={{ color: "red" }}>{error.message}</span>}
            </>
          );
        }}
      />
    </>
  );
};
