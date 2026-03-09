import * as React from "react";
import { FormHelperText, InputAdornment, TextField } from "@mui/material";
import { Col, Row } from "react-bootstrap";

import { Controller } from "react-hook-form";

import { FormInputProps } from "./FormInputProps";
import { NumericFormat } from "react-number-format";

export const FormInputNumber = ({
  name,
  control,
  label,
  type,
  endAdornment,
  className,
  startAdornment,
  endAdornmentOnclick,
  // defaultValue,
  customOnChange,
  placeholder,
  disabled,
  onBlur,
  onFocus,
  inputType,
  onKeyDown,
  maxLength,
  initialValue,
  minValue,
  maxValue
}: FormInputProps) => {
  const handleUserKeyPress = (e: any) => {
    // if (type === "number") {
    //   if (
    //     e.code === "NumpadSubtract" ||
    //     e.code === "Minus" ||
    //     ["e", "E", "+", "-"].includes(e.key)
    //   ) {
    //     e.preventDefault();
    //   }
    //   if (e.code === "NumpadDecimal" || e.code === "Period") {
    //     e.preventDefault();
    //   }
    // }
  };

  const textFieldRef = React.useRef(null);
  React.useEffect(() => {
    const handleWheel = (e) => e.preventDefault();
    textFieldRef &&
      textFieldRef.current &&
      textFieldRef.current.addEventListener("wheel", handleWheel);

    return () => {
      textFieldRef &&
        textFieldRef.current &&
        textFieldRef.current.removeEventListener(
          "wheel",
          handleWheel && handleWheel
        );
    };
  }, []);

  return (
    <Controller
      name={name}
      control={control}
      render={({
        field: { onChange, value },
        fieldState: { error },
        formState,
      }) => (
        <NumericFormat

          onBlur={onBlur}
          disabled={disabled}
          className="roc-mui mb-4 input text-end px-2"
          placeholder={placeholder}
          value={value || initialValue || ""}
          isAllowed={(values) => {
            const { floatValue } = values;
            if (minValue !== undefined && floatValue < minValue) {
              return false;
            }
            if (maxValue !== undefined && floatValue > maxValue) {
              return false;
            }
            return true;
          }}
          allowLeadingZeros
          thousandSeparator=","
          onFocus={onFocus}
          onKeyPress={handleUserKeyPress}
          onChange={(e) => {
            onChange(e);
            customOnChange ? customOnChange(e) : undefined;
          }}
        />
      )}
    />
  );
};
