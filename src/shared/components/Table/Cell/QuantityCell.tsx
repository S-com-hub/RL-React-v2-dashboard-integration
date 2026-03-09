import { TextField } from "@mui/material";
import React, { Dispatch } from "react";
import { Dash, Plus } from "react-bootstrap-icons";
import { useDispatch, useSelector } from "react-redux";
import {
  decrementLockboxCount,
  decrementRiderCount,
  decrementSignCount,
  incrementLockboxCount,
  incrementRiderCount,
  incrementSignCount,
} from "../../../../redux/inst/inst.actions";
import { RootState } from "../../../../redux/store";
import {postTypesOnlyToCheck, postTypesToCheck} from "../../../../constants/Consts";
const QuantityCell = ({
  postType: postType,
  value: initialValue,
  row: { index, values },
  column: { id },
  onInvItemsUpdate,
  in_stock,

  //   updateMyData, // This is a custom function that we supplied to our table instance
}) => {
  // We need to keep and update the state of the cell normally
  const dispatch: Dispatch<any> = useDispatch();
  const [value, setValue] = React.useState(0);

  if (postTypesToCheck.includes(postType)) {
    postType;
  } else if (postTypesOnlyToCheck.includes(postType)) {
    postType;
  } else {
    postType = null;
  }

  const quantity = useSelector((state: RootState) => {
    if (values.type === "sign") {
      const item = state.inst.signList.find((item) => item.id === values.id);
      return item?.quantity;
    } else if (values.type === "rider") {
        const item = state.inst.riderList.find((item) => item.id === values.id);
        return item?.quantity;
    } else {
      const item = state.inst.lockboxList.find((item) => item.id === values.id);
      return item?.quantity;
    }
  });

  const onChange = (e) => {
    setValue(e.target.value);
  };
  const handleUserKeyPress = (e: any) => {
    if (e.code === "Minus") {
      e.preventDefault();
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onChange(e);
    }
  };

  const handleIncrement = () => {

    if (in_stock > 0) {
      const newItem = {
        id: values.id,
        type: postType,
        action: "increment",
        actionFrom: values.type,
      };
      onInvItemsUpdate(newItem);
      switch (values.type) {
        
        case "sign": {
          dispatch(incrementSignCount(values.id, postType));
          break;
        }
        case "rider": {
          dispatch(incrementRiderCount(values.id, postType));

          break;
        }

        default:
          dispatch(incrementLockboxCount(values.id, postType));
          break;
      }
    }
  };

  const handleDecrement = () => {
    if (quantity >= 1) {
      const newItem = {
        id: values.id,
        type: postType,
        action: "decrement",
        actionFrom: values.type,
      };
      onInvItemsUpdate(newItem);

      switch (values.type) {
        case "sign": {
          dispatch(decrementSignCount(values.id, postType));
          break;
        }
        case "rider": {
          dispatch(decrementRiderCount(values.id, postType));
          break;
        }

        default:
          dispatch(decrementLockboxCount(values.id, postType));

          break;
      }
    }
  };

  return (
    <div className="counter-option install-counter-option">
      <span className="rl-counter">
        <Plus
          className="mx-2"
          onClick={(event) => {
            handleIncrement();
          }}
          style={{ display: "block" }}
        />
        <TextField
          value={quantity}
          // onChange={onChange}
          onKeyPress={handleUserKeyPress}
          id="quantity"
        />
        <Dash
          onClick={(event) => {
            handleDecrement();
          }}
          className="mx-2"
          style={{ display: "block" }}
        />
      </span>
    </div>
  );
};
export default QuantityCell;
