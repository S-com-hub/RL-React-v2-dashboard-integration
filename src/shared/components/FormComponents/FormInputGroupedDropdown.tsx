import React from "react";
import { Select, MenuItem, FormControl, InputLabel } from "@mui/material";
import { useController } from "react-hook-form";

export const FormInputGroupedDropdown = ({ control, name, label, options }) => {
  const {
    field: { ref, value, onChange },
  } = useController({
    name,
    control,
    defaultValue: "",
  });

  return (
    <FormControl fullWidth>
      <InputLabel>{label}</InputLabel>
      <Select value={value} onChange={onChange} inputRef={ref}>
        {options.map((group) => (
          <optgroup key={group.group} label={group.group}>
            {group.items.map((item) => (
              <MenuItem key={item.value} value={item.value}>
                {item.label}
              </MenuItem>
            ))}
          </optgroup>
        ))}
      </Select>
    </FormControl>
  );
};


