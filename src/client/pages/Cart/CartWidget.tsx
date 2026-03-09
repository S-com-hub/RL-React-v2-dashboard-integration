import React, { Dispatch } from "react";
import { TableContainer } from "@mui/material";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";

import { Dash, Plus, TrashFill } from "react-bootstrap-icons";
import { Col, Row } from "react-bootstrap";
import { PackageModel } from "../../../shared/model/Package";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import { CartItemModel } from "../../model/CartItem";
import { useSearchParams } from "react-router-dom";

interface CartWidgetProps {}

const CartWidget: React.FunctionComponent<CartWidgetProps> = ({}) => {
  const dispatch: Dispatch<any> = useDispatch();
  const selectedPlan: PackageModel = useSelector(
    (state: RootState) => state.plan.selectedPlan
  );
  const cart: CartItemModel[] = useSelector(
    (state: RootState) => state.order.cart
  );
  const [searchParams, setSearchParams] = useSearchParams();
  const [discountCode, setDiscountCode] = React.useState("");
  let discount_code;
  React.useEffect(() => {
    if (searchParams) {
      setSearchParams(searchParams);
      discount_code = searchParams.get("discount_code");
      setDiscountCode(discount_code);
    }
  }, [searchParams]);
  return (
    <Row className="rl-pricing-ordersummary">
      <Col>
        <TableContainer component={Paper} style={{ maxHeight: 210 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Package </TableCell>
                <TableCell component="th" scope="row">
                  Price
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              <TableRow>
                <TableCell>{selectedPlan.name}</TableCell>
                <TableCell component="td" scope="row">
                  <span className="price-unit">$&nbsp;</span>
                  {selectedPlan.price && (typeof selectedPlan.price == 'number') ? selectedPlan.price : 0}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>
                  &nbsp;*Discount {discountCode && discountCode} applied
                </TableCell>
                <TableCell component="td" scope="row">
                  <span className="price-unit">[$&nbsp;</span>
                  {selectedPlan.save}]
                </TableCell>
              </TableRow>

              {selectedPlan.products &&
                selectedPlan.products.map((feature, index) => (
                  <TableRow
                    key={index}
                    sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                  >
                    <TableCell component="td" scope="row">
                      {feature.name}
                    </TableCell>
                    <TableCell component="td" scope="row">
                      <span className="price-unit">$&nbsp;</span>
                      {feature.price}
                    </TableCell>
                  </TableRow>
                ))}
              {cart &&
                cart
                  .filter((cartItem) => cartItem.type === "plan")
                  .map((feature, index) => (
                    <TableRow
                      key={index}
                      sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                    >
                      <TableCell component="td" scope="row">
                        {feature.name}
                      </TableCell>
                      <TableCell component="td" scope="row">
                        <span className="price-unit">$&nbsp;</span>
                        {feature.price}
                      </TableCell>
                    </TableRow>
                  ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Col>
    </Row>
  );
};

export default CartWidget;
