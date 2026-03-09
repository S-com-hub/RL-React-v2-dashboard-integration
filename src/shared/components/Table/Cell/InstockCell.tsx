import { TextField } from "@mui/material";
import { useSelector } from "react-redux";
import { RootState } from "../../../../redux/store";
const InstockCell = ({
  value: initialValue,
  row: { index, values },
  column: { id },
  //   updateMyData, // This is a custom function that we supplied to our table instance
}) => {
  // We need to keep and update the state of the cell normally

  const in_stock = useSelector((state: RootState) => {
    if (values.type === "sign") {
      // return state.inst.signList[index].in_stock;
      const item = state.inst.signList.find((item) => item.id === values.id);
      return item?.in_stock;
    } else if (values.type === "rider") {
      // return state.inst.riderList[index].in_stock;
      const item = state.inst.riderList.find((item) => item.id === values.id);
      return item?.in_stock;
    } else {
      const item = state.inst.lockboxList.find((item) => item.id === values.id);
      return item?.in_stock;
      // return state.inst.lockboxList[index].in_stock;
    }
  });

  return (
    <div className="counter-option install-instock">
      <TextField value={in_stock} id="in_stock" />
    </div>
  );
};
export default InstockCell;
