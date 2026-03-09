import {
  Checkbox,
  FormControlLabel,
  FormGroup,
  FormHelperText,
} from "@mui/material";
import React from "react";
import { Controller } from "react-hook-form";

import { FormInputProps } from "./FormInputProps";
import { Link } from "react-router-dom";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import RadioButtonCheckedIcon from "@mui/icons-material/RadioButtonChecked";

export const FormInputCheckbox = ({
  name,
  control,
  label,
  onChange,
  customOnChange,
  defaultChecked,
  toolTip,
  type,
  icon,
  checkedIcon,
  disabled,
  removeCheckboxStartPadding = false,
}: FormInputProps) => {
  const [checked, setChecked] = React.useState<boolean>(false);

  const handleChange = (event: any) => {
    console.log(event.target.checked);
    setChecked(event.target.checked);
  };

  const tooltip = (
    <Tooltip id="tooltip">
      <strong>{toolTip}</strong>
    </Tooltip>
  );

  return (
    <Controller
      name={name}
      defaultValue={false}
      control={control}
      render={({
        field: { onChange, value },
        fieldState: { error },
        formState,
      }) => (
        <>
          {toolTip ? (
            <OverlayTrigger placement="left" overlay={tooltip}>
              <FormGroup>
                <FormControlLabel
                  control={
                    <Checkbox
                      className={`mb-4 common-class2 ${
                        type === "radio"
                          ? "radio-like-checkbox"
                          : "default-class"
                      } ${removeCheckboxStartPadding ? "ps-0" : ""}`}
                      icon={
                        type === "radio"
                          ? <RadioButtonUncheckedIcon />
                          : undefined
                      }
                      checkedIcon={
                        type === "radio"
                          ? <RadioButtonCheckedIcon />
                          : undefined
                      }
                      checked={value || defaultChecked || false}
                      onChange={(e) => {
                        onChange(e);
                        customOnChange ? customOnChange(e) : undefined;
                      }}
                      // value={value || ""}
                      disabled={disabled}
                    />
                  }
                  label={label}
                  labelPlacement="end"
                />
                <FormHelperText>{error ? error.message : null}</FormHelperText>
              </FormGroup>
            </OverlayTrigger>
          ) : (
            <FormGroup>
              <FormControlLabel
                control={
                  <Checkbox
                    className={`mb-4 common-class2 ${
                      type === "radio" ? "radio-like-checkbox" : "default-class"
                    } ${removeCheckboxStartPadding ? "ps-0" : ""}`}
                    icon={
                      type === "radio"
                        ? <RadioButtonUncheckedIcon />
                        : undefined
                    }
                    checkedIcon={
                      type === "radio"
                        ? <RadioButtonCheckedIcon />
                        : undefined
                    }
                    checked={value}
                    onChange={(e) => {
                      onChange(e);
                      customOnChange ? customOnChange(e) : undefined;
                    }}
                    // value={value || ""}
                    disabled={disabled}
                  />
                }
                label={label}
                labelPlacement="end"
              />
              <FormHelperText>{error ? error.message : null}</FormHelperText>
            </FormGroup>
          )}
        </>
      )}
    />
  );
};
