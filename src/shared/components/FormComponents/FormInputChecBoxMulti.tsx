import * as React from "react";
import OutlinedInput from "@mui/material/OutlinedInput";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import ListItemText from "@mui/material/ListItemText";
import Select from "@mui/material/Select";
import Checkbox from "@mui/material/Checkbox";
import { FormInputProps } from "./FormInputProps";
import { Controller } from "react-hook-form";
import { FormHelperText, ListItemIcon } from "@mui/material";

export const FormInputCheckBoxMulti = ({
  name,
  control,
  setValue,
  label,
  options,
  initialValues,
  customOnChange,
}: FormInputProps) => {
  const ITEM_HEIGHT = 48;
  const ITEM_PADDING_TOP = 8;
  const MenuProps = {
    PaperProps: {
      style: {
        maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
        width: 250,
      },
    },
  };

  const [selected, setSelected] = React.useState(initialValues && initialValues);
  const isAllSelected =
    options.length > 0 && selected.length === options.length;

  const handleChange = (event) => {
    const value = event.target.value;
    const selectedOptions = [];
    options.map((option) => {
      selectedOptions.push(option.label);
    });
    if (value[value.length - 1] === "all") {
      setSelected(selected.length === options.length ? [] : selectedOptions);
      return;
    }
    setSelected(value);
  };

  React.useEffect(() => {
    setValue(name, selected);
  }, [selected]);



  return (
    <div className="rl-intents-input">
      <FormControl sx={{ m: 1, width: 300 }}>
        <InputLabel id="demo-multiple-checkbox-label">{label}</InputLabel>
        <Controller
          control={control}
          name={name}
          render={({ fieldState: { error } }) => (
            <>
              <Select
                className="rl-intents"
                multiple
                value={selected}
                onChange={handleChange}
                input={<OutlinedInput label="Tag" />}
                renderValue={(selected: any) => selected.join(", ")}
                MenuProps={MenuProps}
              >
                <MenuItem value="all" className="rl-intents">
                  <ListItemIcon>
                    <Checkbox
                      checked={isAllSelected}
                      indeterminate={
                        selected.length > 0 && selected.length < options.length
                      }
                    />
                  </ListItemIcon>
                  <ListItemText primary="Select All" />
                </MenuItem>

                {(Array.isArray(options)
                  ? options.map(({ value, label, disabled }) => [
                    value,
                    label,
                    disabled,
                  ])
                  : Object.entries(options)
                ).map(([value, label, disabled]) => {
                  return (
                    <MenuItem className="rl-intents" key={value} value={label} disabled={disabled}>
                      <ListItemIcon>
                        <Checkbox checked={selected && selected.length > 0 && selected.indexOf(label) > -1} />
                      </ListItemIcon>
                      <ListItemText primary={label} />
                    </MenuItem>
                  );
                })}
              </Select>
              <FormHelperText className="rl-error-message">
                {error ? "Intent is required" : null}
              </FormHelperText>
            </>
          )}
        />
      </FormControl>
    </div>
  );
};
