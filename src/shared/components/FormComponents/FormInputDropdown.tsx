import React from "react";
import {
  FormControl,
  FormHelperText,
  Input,
  InputLabel,
  MenuItem,
  Select,
} from "@mui/material";
import { Controller } from "react-hook-form";
import { FormInputProps } from "./FormInputProps";
import { X } from "react-bootstrap-icons";
import { DropDownOptionsModel } from "../../model/DropdownOptions";

export const FormInputDropdown: React.FC<FormInputProps> = ({
  name,
  options,
  control,
  label,
  placeholder,
  disabled,
  defaultValue,
  setValue,
  onChange,
  customOnChange,
  onMouseLeave,
  onBlur,
  from,
  onClear,
  endAdornmentOnclick,
  showEndAdornment = true,
  inputType,
}) => {
  // React.useEffect(() => {
  //   if (from !== "MultiB") {
  //     setValue(name, "");
  //   }
  // }, []);

  const generateSingleOptions = () => {
    return options.map((option: DropDownOptionsModel) => {
      return (
        <MenuItem
          key={option.value}
          value={option.value}
          disabled={option.disable}
        >
          {option.label}
        </MenuItem>
      );
    });
  };
  const handleClearClick = () => {
    if (endAdornmentOnclick) {
      endAdornmentOnclick();
    }
    setValue(name, "");
    if (onClear) {
      onClear();
    }
  };
  const Placeholder = ({ children }) => {
    return <div>{children}</div>;
  };
  return (
    <FormControl size={"medium"} fullWidth className="mb-3">
      <InputLabel htmlFor="name">{label}</InputLabel>
      <Controller
        render={({ field: { onChange, value }, fieldState: { error } }) => (
          <>
            <Select
              labelId="name"
              displayEmpty
              onBlur={onBlur}
              defaultValue={defaultValue}
              renderValue={(selected) => {
                if (!selected) {
                  return <div className="rl-placeholder-input"> <Placeholder>{placeholder}</Placeholder></div>;
                }
                const selectedOption = options.find((opt) => opt.value === selected);
                return selectedOption?.label || '';
              }}
              onChange={(e) => {
                onChange(e);
                customOnChange ? customOnChange(e) : undefined;
              }}
              // onChange={customOnChange}
              onMouseLeave={onMouseLeave}
              value={value || ""}
              error={!!error}
              disabled={disabled}
              // placeholder={placeholder}
              label="Age"
              endAdornment={
                <span className="rl-dropdown-close">
                  {value && showEndAdornment ? (
                    <X onClick={handleClearClick} />
                  ) : ''}
                </span>
              }
            >
              {generateSingleOptions()}
            </Select>
            {inputType !== "pricing" && (
              <FormHelperText>{error ? error.message : null}</FormHelperText>
            )}
          </>
        )}
        control={control}
        name={name}
      />
    </FormControl>
  );
};
