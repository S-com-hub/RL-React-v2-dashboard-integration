import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import * as React from "react";
import { Controller } from "react-hook-form";
import { FormInputProps } from "./FormInputProps";
import { TextField } from "@mui/material";
import { scrollDown } from "../../../utils/Scroll";

export const FormInputDate = ({
  name,
  control,
  label,
  view = ["day"],
  disabled,
  placeholder,
  refEl,
  type,
  className,

}: FormInputProps) => {
  // const [opened, setOpened] = React.useState(false);

  // const toggleOpen = () => {
  //   setOpened((v) => !v);
  // };

  // const disableScroll = () => {
  //   document.body.style.overflow = "hidden";
  // };
  // const enableScroll = () => {
  //   document.body.style.overflow = "auto";
  // };

  // React.useEffect(() => {
  //   if (opened) {
  //     disableScroll();
  //   } else {
  //     enableScroll();
  //   }
  // }, [opened]);

  const [isOpen, setIsOpen] = React.useState(false);
  const [anchorEl, setAnchorEl] = React.useState(null);
  const handleClick = (event) => {
    // scrollDown(refEl);
    // toggleOpen();
    setIsOpen((isOpen) => !isOpen);
    setAnchorEl(event.currentTarget);
  };

  const handleUserKeyPress = (event: any) => {
    event.preventDefault();
  };

  let styleType: string;

  if (type === "pickup") {
    styleType = "rl-inventory-calendar"
  } else if (type === "propDetail") {
    styleType = "rl-appointment-date-calendar"
  } else if (type === "propDetail") {
    styleType = "rl-advertisement-calendar"
  } else {
    styleType = "noDateStyle"
  }


  const test = document.getElementsByClassName("MuiPopper-root")
  setTimeout(() => {
    test && test.length && test[0].classList.add(styleType);
    // console.log(test[0]);
  }, 1);

  // injectTheme();

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Controller
        name={name}
        control={control}
        render={({
          field: { onChange, value },
          fieldState: { error },
          formState,
        }) => (
          <DatePicker
            ref={refEl}
            disabled={disabled}
            disablePast
            views={view}
            label={label}
            value={value || null}
            onChange={(e) => {
              onChange(e);
              // toggleOpen();
            }}
            // open={opened}
            PopperProps={{
              placement: "bottom-start",
              anchorEl: anchorEl
            }}
            renderInput={(params) => (
              <TextField
                fullWidth
                disabled
                type="date"
                onKeyDown={handleUserKeyPress}
                onClick={(e) => {
                  handleClick(e);
                }}
                {...params}
                error={!!error}
                helperText={error ? error.message : null}
              />
            )}
          />
        )}
      />
    </LocalizationProvider>
  );
};
