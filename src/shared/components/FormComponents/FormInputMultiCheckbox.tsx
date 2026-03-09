import React, { useEffect, useState } from "react";
import {
  Checkbox,
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
} from "@mui/material";
import { Controller } from "react-hook-form";
import { FormInputProps } from "./FormInputProps";
import { Col, Figure, Row } from "react-bootstrap";
import { InfoCircle, PlayFill, Trash } from "react-bootstrap-icons";

export const FormInputMultiCheckbox: React.FC<FormInputProps> = ({
  name,
  control,
  setValue,
  label,
  options,
  disabled = false,
  singleSelect = false,
  endAdornment,
  selectecItems,

  from = null,
}) => {
  const [selectedItems, setSelectedItems] = useState<any>(
    from === "video"? [] : selectecItems
  );

  // we are handling the selection manually here
  const handleSelect = (value: any) => {
    const isPresent = selectedItems.indexOf(value);
    if (isPresent !== -1) {
      const remaining = selectedItems.filter((item: any) => item !== value);
      setSelectedItems(remaining);
    } else {
      // setSelectedItems((prevItems: any) => [...prevItems,value]);
      singleSelect
        ? setSelectedItems((prevItems: any) => [value])
        : setSelectedItems((prevItems: any) => [...prevItems, value]);
    }
  };

  // we are setting form value manually here
  useEffect(() => {
    // if (selectedItems.includes("none")) {
    //   setSelectedItems([{ value: "none", label: "None" }])
    //   setValue("none", [{ value: "none", label: "None" }]);
    // }
    setValue(name, selectedItems);
  }, [selectedItems]);

  return (
    <FormControl size={"small"} variant={"outlined"}>
      <FormLabel component="legend">{label}</FormLabel>

      <div className="rl-checkbox-list row">
        {options.map((option: any) => {
          return (
            <div
              className={`${
                from === "playlist" ? "rl-checkbox-video col-6" : "col-12"
              }`}
            >
              {from === "playlist" && (
                <div>
                  <Figure>
                    <Figure.Image
                      width={180}
                      height={180}
                      src={option.thumbnail}
                      fluid
                    />
                  </Figure>
                  <div className="rl-video-icon">
                    <PlayFill />
                  </div>
                </div>
              )}

              <FormControlLabel
                control={
                  <Controller
                    name={name}
                    render={({ fieldState: { error } }) => {
                      return (
                        <>
                          <Row>
                            <Checkbox
                              checked={selectedItems?.includes(option.value)}
                              onChange={() => handleSelect(option.value)}
                            />
                          </Row>
                          <Row>
                            <FormHelperText>
                              {error ? error.message : null}
                            </FormHelperText>
                          </Row>
                        </>
                      );
                    }}
                    control={control}
                  />
                }
                label={option.label}
                key={option.value}
              />
            </div>
          );
        })}
      </div>
    </FormControl>
  );
};
