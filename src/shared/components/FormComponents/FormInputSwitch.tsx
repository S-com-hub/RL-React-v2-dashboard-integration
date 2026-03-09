import { Switch } from "@mui/material";
import { Controller } from "react-hook-form";

import { FormInputProps } from "./FormInputProps";

export const FormInputSwitch = ({
  name,
  control,
  label,
  disabled,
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
        <Switch
          sx={{ m: 1 }}
          checked={value}
          disabled={disabled}
          value={value}
          onChange={onChange}
        />
      )}
    />
  );
};
