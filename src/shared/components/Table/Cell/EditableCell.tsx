import React from "react";
const EditableCell = ({
  value: initialValue,
  row: { index, values },
  column: { id },
  updateMyData, // This is a custom function that we supplied to our table instance
}) => {
  // We need to keep and update the state of the cell normally
  const [value, setValue] = React.useState(initialValue);

  React.useEffect(() => {
    onBlur();
  }, []);

  const onChange = (e) => {
    setValue(e.target.value);
  };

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
      onBlur();
    }
  };

 

  // We'll only update the external data when the input is blurred
  const onBlur = () => {
    let colData = {
      index,
      id,
      new_price: value,
      visibility: 1,
      package_variant_id: values.package_variant_id,
      product_variant_id: values.product_variant_id,
      price: values.price,
      difference: +values.price - +value,
    };
    updateMyData(colData);
  };
  // If the initialValue is changed external, sync it up with our state
  React.useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  const inputFeildRef = React.useRef(null);
  React.useEffect(() => {
    const handleWheel = (e) => e.preventDefault();
    inputFeildRef.current.addEventListener("wheel", handleWheel);

    return () => {
      inputFeildRef.current.removeEventListener("wheel", handleWheel);
    };
  }, []);
  return (
    <input
      value={value}
      ref={inputFeildRef}
      onChange={onChange}
      onBlur={onBlur}
      pattern="^[\d]*$"
      onKeyPress={handleUserKeyPress}
      id="new_price"
      type="number"
      min="0"
    />
  );
};
export default EditableCell;
