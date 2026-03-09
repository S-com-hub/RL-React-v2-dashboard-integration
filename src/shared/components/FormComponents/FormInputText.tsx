import * as React from "react";
import { FormHelperText, InputAdornment, TextField } from "@mui/material";
import { Col, OverlayTrigger, Row, Tooltip } from "react-bootstrap";

import { Controller } from "react-hook-form";

import { FormInputProps } from "./FormInputProps";
import { initial } from "lodash";

export const FormInputText = ({
  name,
  control,
  label,
  toolTip,
  type,
  isDecimal = false,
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
  tabIndex,
  maxLength,
  checked,
  initialValue
}: FormInputProps) => {
  const handleUserKeyPress = (e: any) => {
    if (type === "number") {
      if (
        e.code === "NumpadSubtract" ||
        e.code === "Minus" ||
        ["e", "E", "+", "-"].includes(e.key)
      ) {
        e.preventDefault();
      }

      if (!isDecimal && (e.code === "NumpadDecimal" || e.code === "Period")) {
        e.preventDefault();
      }
    }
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

  const tooltip = (
    <Tooltip id={name}>
      <strong>{toolTip}</strong>
    </Tooltip>
  );

  const regularRender = (error, onChange, value) => {
    return (<>
      {/* <FormLabel component="legend">{label}</FormLabel> */}
      <TextField
        ref={textFieldRef}
        autoComplete="new-password"
        onBlur={onBlur}
        disabled={disabled}
        placeholder={placeholder}
        label={label}
        className="roc-mui mb-4 input"
        helperText={error ? error.message : null}
        error={!!error}
        onChange={(e) => {
          onChange(e);
          customOnChange ? customOnChange(e) : undefined;
        }}
        value={value || initialValue || ""}
        fullWidth
        variant="outlined"
        onFocus={onFocus}
        inputProps={{ maxLength: maxLength }}
        // onKeyDown={onKeyDown}
        onKeyPress={handleUserKeyPress}
        type={type}
        onKeyDown={onKeyDown}
        InputProps={{
          endAdornment: (
            <span onClick={endAdornmentOnclick}>
                      {value && (
                        <InputAdornment position="end">
                          {endAdornment}
                        </InputAdornment>
                      )}
                    </span>
          ),
        }}
      />
    </>)
  }

  const pricingRender = (error, onChange, value) => {
    return (<>
      <div>
        <Row>
          <Col>
            <TextField
              ref={textFieldRef}
              autoComplete="new-password"
              onBlur={onBlur}
              disabled={disabled}
              placeholder={placeholder}
              label={label}
              className="roc-mui mb-4 input"
              inputProps={{ maxLength: maxLength }}
              // onWheel={(e) =>
              //   e.target instanceof HTMLElement && e.target.blur()
              // }

              // helperText={error ? error.message : null}
              error={!!error}
              onChange={(e) => {
                onChange(e);
                customOnChange ? customOnChange(e) : undefined;
              }}
              value={value || ""}
              fullWidth
              variant="outlined"
              onFocus={onFocus}
              onKeyDown={onKeyDown}
              onKeyPress={handleUserKeyPress}
              type={type}
              // defaultValue={defaultValue}
              InputProps={{
                endAdornment: (
                  <span onClick={endAdornmentOnclick}>
                            {value && (
                              <InputAdornment position="end">
                                {endAdornment}
                              </InputAdornment>
                            )}
                          </span>
                ),
                // startAdornment: (
                //   <InputAdornment position="start">{endAdornment}</InputAdornment>
                // )
              }}
            />
          </Col>
        </Row>
      </div>
    </>);
  }

  return (
    <Controller
      name={name}
      control={control}
      render={({
                 field: { onChange, value },
                 fieldState: { error },
                 formState,
               }) => (
        <OverlayTrigger overlay={tooltip} placement={'left'}>
          {inputType !== 'pricing' ? (
            regularRender(error, onChange, value)
            ) : (
            pricingRender(error, onChange, value)
            )}
        </OverlayTrigger>
      )}
    />
  );
};

export default FormInputText;