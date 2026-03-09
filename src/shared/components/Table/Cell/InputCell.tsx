import React from "react";
const InputCell = ({
  value: initialValue,
  row: { index, values },
  column: { id },
  handleOnBlur,
}) => {
  // We need to keep and update the state of the cell normally
  const [value, setValue] = React.useState(initialValue);

  const handleUserKeyPress = (e: any) => {
    if (
      e.code === "NumpadSubtract" ||
      e.code === "Minus" ||
      ["e", "E", "+", "-"].includes(e.key)
    ) {
      e.preventDefault();
    }
    if (e.code === "NumpadDecimal" || e.code === "Period") {
      e.preventDefault();
    }
    if (e.code === "Enter" || e.code === "Tab" ||e.code === "NumpadEnter" ) {
      // onBlur();
    }
  };
  const onChange = (e) => {
    setValue(e.target.value);
  };

  React.useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);
  // We'll only update the external data when the input is blurred
  const onBlur = () => {
    let colData = {
      new_price: value,
      package_variant_id: values.package_variant_id,
      product_variant_id: values.product_variant_id,
      visibility: values.visibility
    };
    handleOnBlur(colData);
  };
  // If the initialValue is changed external, sync it up with our state

  const inputFeildRef = React.useRef(null);
  React.useEffect(() => {
    const handleWheel = (e) => e.preventDefault();

    // Add a check to ensure that inputFeildRef.current is not null
    if (inputFeildRef.current) {
      inputFeildRef.current.addEventListener("wheel", handleWheel);

      return () => {
        inputFeildRef.current.removeEventListener("wheel", handleWheel);
      };
    }
  }, [inputFeildRef.current]); 

  return (
    <input
    value={value}
    onBlur={onBlur} // Use handleOnBlur here
    pattern="^[\d]*$"
    onChange={onChange}
    onKeyPress={handleUserKeyPress}
    id="new_price"
    type="number"
    min="0"
  />
  );
};
export default InputCell;
