import React, { useState } from 'react';
import { Controller } from 'react-hook-form';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { MobileDatePicker, DesktopDatePicker } from '@mui/x-date-pickers';
import { TextField, useMediaQuery } from '@mui/material';
import dayjs from 'dayjs';
import {useSelector} from "react-redux";
import {RootState} from "../../../redux/store";

function FormInputDateMui({
    name,
    control,
    label,
    placeholder,
    type,
}) {
    const propertyDetail = useSelector((state: RootState) => state.order.propertyDetail);
    const [open, setOpen] = useState(false);
    const tomorrow = dayjs().add(1, 'day').toDate();
    const isMobile = useMediaQuery('(max-width:600px)');
    const bookeDates = useSelector((state: RootState) => state.order.fullyBookedDates);
    const marketId = useSelector((state: RootState) => state.order.propertyDetail.market_id);

    const onKeyDown = (e) => {
        e.preventDefault();
     };
     
    function disableDates(date) {
        /**
         * Months start at 0
         * March = 2, etc...
         */
        const currentTime = dayjs();
        const today = currentTime.startOf('day');
        // Disable today
        if (date.isSame(today, 'day')) {
            return true;
        }
        
        const isAfter4PM = currentTime.hour() >= 16;
        const dateString = date.year() + "-" + (date.month()+1) + "-" + date.date();
        //compare first date string to date in bookedDates
        let isBooked = bookeDates.some((dItem) => {
            const [year, month, day] = dItem.date.split('-').map(Number)
            let string1 = new Date(year, month-1, day);
            let string2 = new Date(date.year(), date.month(), date.date())

            const isSameDay = string1.getTime() === string2.getTime();
            const isSameMarket = dItem.markets.some((market) => {
                return parseInt(market) === marketId
            });
            return isSameDay && isSameMarket;
        })
        if (isBooked) return true;

        // Disable tomorrow if it's after 4 PM
        if (isAfter4PM) {
            const tomorrow = currentTime.add(1, 'day').startOf('day');
            if (date.isSame(tomorrow, 'day')) {
                return true;
            }

            if (currentTime.date() === 31 && currentTime.month() === 7 && date.date() === 3 && date.month() === 8) {
                return true;
            }
        }

        // Disable Sundays
        if (date.day() === 0) {
            return true;
        }

        // Disable if it's after 4 PM on Saturday
        if (isAfter4PM && date.day() === 1 && date.day() === 6) {
            return true;
        }

        // Disable July 4th
        if (date.date() === 4 && date.month() === 6) {
            return true;
        }

        if (date.date() === 2 && date.month() === 8 && date.year() === 2024) return true;

        // Disable December 24th and 25th
        if (/*(date.date() === 24 && date.month() === 11) ||*/ (date.date() === 25 && date.month() === 11)) {
            return true;
        }
      
        // Disable scheduling future date
        if (propertyDetail?.access_access_date_unix) {
            const accessDay = dayjs(propertyDetail.access_access_date_unix); 
            if (
                date.date() === accessDay.date() &&
                date.month() === accessDay.month() &&
                date.year() === accessDay.year()
            ) {
                return true;
            }
        }

        
        // disable post_install_date
        if (propertyDetail.post_install_date !== "Same Day" && dayjs(propertyDetail.post_install_date).isValid()) {
            const accessDay = dayjs(propertyDetail.post_install_date); 
            if (
                date.date() === accessDay.date() &&
                date.month() === accessDay.month() &&
                date.year() === accessDay.year()
            ) {
                return true;
            }
        }
        
        
        return false;
    }

    const handleDateChange = (date, field) => {
        if (date) {
            field.onChange(date.toDate());
        } else {
            field.onChange(null);
        }
    };

    const PickerComponent = isMobile ? MobileDatePicker : DesktopDatePicker;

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
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                <PickerComponent
                                    className="form-control rlform-control"
                                    open={open}
                                    value={field.value || null}
                                    disablePast
                                    shouldDisableDate={disableDates}
                                    minDate={tomorrow}
                                    disableHighlightToday={true}
                                    onClose={() => setOpen(false)}
                                    onOpen={() => setOpen(true)}
                                    onChange={(newValue) => handleDateChange(newValue, field)}
                                    renderInput={(params) => (
                                        <TextField
                                        onKeyDown={onKeyDown}
                                            {...params}
                                            error={!!error}
                                            helperText={error ? error.message : null}
                                            onClick={(e) => setOpen(true)}
                                            InputProps={{
                                                endAdornment: null, // Remove the edit icon
                                            }}
                                        />
                                    )}
                                />
                            </LocalizationProvider>
                        </>
                    );
                }}
            />
        </>
    );
}

export default FormInputDateMui;
