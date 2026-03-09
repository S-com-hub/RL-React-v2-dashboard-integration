import { InputAdornment, TextField } from "@mui/material";
import React from "react";
import { Controller } from "react-hook-form";

import { FormInputProps } from "./FormInputProps";

export const FormInputTextArea = ({
  name,
  control,
  label,
  onBlur,
  maxRows = 3,
  placeholder,
  maxLength = 100,
  customOnChange,
  initialValue
}: FormInputProps) => {
  return (
    <Controller
      name={name}
      control={control}
      render={({
        field: { onChange, value },
        fieldState: { error },
        formState,
      }) => (
        <div className="rl-textarea">
          <TextField
            onBlur={onBlur}
            label={label}
            className="mb-4"
            helperText={error ? error.message : null}
            error={!!error}
            onChange={(e) => {
              onChange(e);
              customOnChange ? customOnChange(e) : undefined;
            }}
            value={value || initialValue || ""}
            fullWidth
            minRows={3}
            variant="outlined"
            multiline
            InputLabelProps={{ shrink: true }}
            maxRows={maxRows}
            id="outlined-multiline-static"
            type="textarea"
            placeholder={placeholder}
            inputProps={{
              maxLength: maxLength,
            }}
          />
          <span className="text-muted rl-textarea-count">
            {`${value ? value.length : 0}/${maxLength}`}
          </span>
        </div>
      )}
    />
  );
};

export default FormInputTextArea;