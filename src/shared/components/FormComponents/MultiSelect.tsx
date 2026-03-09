import { Controller } from "react-hook-form";
import { Multiselect } from "multiselect-react-dropdown";
import * as React from "react";

import { FormInputProps } from "./FormInputProps";
import { FormControl, InputLabel, TextField } from "@mui/material";

export const FormInputMultiSelect = ({
  name,
  control,
  label,
  options,
  displayValue,
  placeholder,
  className,
  customOnChange,
  disabled,
}: FormInputProps) => {
  const styles = {
    multiValue: (styles) => {
      return {
        ...styles,
        // multiselectContainer:{...},
        // searchBox: {
        //   border: "none",
        //   minHeight: "50px",
        // },
        // optionContainer: {
        //   border: "5px solid",
        // },
        // chips: { // To change css chips(Selected options)
        //   background: "red",
        // },
      };
    },
  };
  return (
    <FormControl size={"medium"} fullWidth className="mb-3">
      <InputLabel>{label}</InputLabel>
      <Controller
        control={control}
        name={name}
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <>
            <Multiselect
             
              options={[
                { label: "All", value: "*" },
                { label: "None", value: "-" },
                ...options,
              ]}
              onSelect={(e) => {
                onChange(e);
                customOnChange ? customOnChange(e) : undefined;
              }}
              onRemove={(e) => {
                onChange(e);
                customOnChange ? customOnChange(e) : undefined;
              }}
              style={styles}
              isObject={true}
              showCheckbox={true}
              placeholder={
                value === undefined
                  ? null
                  : value.length === 0
                  ? placeholder
                  : null
              }
              closeOnSelect={false}
              // onSelect={onChange}
              selectedValues={value}
              displayValue={displayValue}
              className={error ? "rl-error-input" : "without_error"}
            />
            {/* {console.log('%cMultiSelect.tsx line:53 value', 'color: #007acc;', value.length,)} */}
            <span className={"rl-error-text"}>
              {error ? error.message : null}
            </span>
          </>
        )}
      />
    </FormControl>
  );
};

// https://openbase.com/js/multiselect-react-dropdown/documentation
