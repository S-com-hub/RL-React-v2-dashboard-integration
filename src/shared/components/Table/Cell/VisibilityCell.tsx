import React from "react";
import { Eye, EyeSlash } from "react-bootstrap-icons";
const VisibilityCell = ({
  value: initialValue,
  row: { index, values },
  column: { id },
  handleOnChange,
}) => {
  const [visibility, setVisibility] = React.useState(false);

  React.useEffect(() => {
    if (initialValue === 0) {
      setVisibility(true);
    } else {
      setVisibility(false);
    }
  }, [initialValue]);

  const toggleVisibility = React.useCallback(() => {
    setVisibility((v) => !v);
  }, []);

  const handleOnclick = async (e: any) => {
    let colData = {
      product_variant_id: values.product_variant_id,
      visibility: visibility ? 1 : 0,
    };
  handleOnChange(colData);
  };

  return (
    <span
      onClick={(e) => {
        toggleVisibility();
        handleOnclick(e);
      }}
    >
      {visibility ? <EyeSlash /> : <Eye />}
    </span>
  );
};
export default VisibilityCell;
