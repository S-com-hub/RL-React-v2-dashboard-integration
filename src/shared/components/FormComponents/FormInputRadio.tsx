import {
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  Radio,
  RadioGroup,
} from "@mui/material";
import React from "react";

import { Row } from "react-bootstrap";

import { Controller } from "react-hook-form";
import { FormInputProps } from "./FormInputProps";
import InputLabel from "@mui/material/InputLabel";

export const FormInputRadio: React.FC<FormInputProps> = ({
  name,
  control,
  disabled,
  label,
  options,
  onChange,
  defaultValue,
  customOnChange,
  labelPlacement,
  setValue,
  row = true,
}) => {


  const generateRadioOptions = () => {
    return options.map((singleOption, index) => (
      <span className="rl-card-radio col-md-6 " key={index}>
        {singleOption.icon && singleOption.icon}
        <FormControlLabel
          onChange={onChange}
          key={index}
          value={singleOption.value}
          label={singleOption.label}
          labelPlacement={labelPlacement ? labelPlacement : "end"}
          control={
            <Radio
            disabled={disabled}
              style={{
                color: singleOption.fillColor && singleOption.fillColor,
              }}
            />
          }
        />
      </span>
    ));
  };

  return (
    <FormControl component="fieldset" className="mb-3 rl-card-checkbox">
      <InputLabel>{label}</InputLabel>
      <Controller
        name={name}
     
        control={control}
        defaultValue={defaultValue}
        render={({
       
          field: { onChange, value },
          fieldState: { error },
          formState,
        }) => (
          <>
            <RadioGroup
              value={value || ""}
              onChange={(e) => {
                onChange(e);
                customOnChange ? customOnChange(e) : undefined;
              }}
              row={row}
            >
              {generateRadioOptions()}
            </RadioGroup>
            <FormHelperText>{error ? error.message : null}</FormHelperText>
          </>
        )}
      />
    </FormControl>
  );
};
