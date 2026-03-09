import React, { Dispatch } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import {
  getOrderSummarySnapshot,
  getAffiliateCreditBalance
} from "../../../redux/order/order.actions";
import { RootState } from "../../../redux/store";
import Widget from "../../../shared/components/Widget/Widget";
import { CartItemModel } from "../../model/CartItem";
import { OrderSnapshotModel } from "../../model/OrderSnapshot";

interface CartTotalProps {}

const CartTotal: React.FunctionComponent<CartTotalProps> = () => {
  const location = useLocation();
  const dispatch: Dispatch<any> = useDispatch();
  const cart: CartItemModel[] = useSelector(
    (state: RootState) => state.order.cart
  );
  const cartCount: number = useSelector(
    (state: RootState) => state.order.cartCount
  );
  const orderSnapshot: OrderSnapshotModel = useSelector(
    (state: RootState) => state.order.orderSummary
  );
  const currentUser: any = useSelector(
    (state: RootState) => state.auth.customer
  );

  const postCode = ["new_standard_post", "new_h-frame/luxury", "new_over_the_wall"];
  const unselectPackage: CartItemModel[] = useSelector((state: RootState) => state.order.unselectedPackagePost);

  const adjustedGrossTotal = unselectPackage.reduce((total, unselectItem) => {
    const isInCart = cart.some((cartItem) => cartItem.code === unselectItem.code);
    const hasPostCodeInCart = cart.some((cartItem) => postCode.includes(cartItem.code));

    if (!isInCart && hasPostCodeInCart) {
      return total - unselectItem.price;
    }
    return total;
  }, orderSnapshot?.grossTotal || 0);


  const [orderTotalWidgetData, setOrderTotalWidgetData] = React.useState({
    textColor: "text-white",
    bgColor: "bg-secondary rl-pricing-total",
    title: "Total",
    description: "Lorem ipsum dolor sit",
    count: 0,
    border: "secondary",
    type: "order-total",
    listData: {
      title: "Total",
    },
  });

  React.useEffect(() => {
    if (orderSnapshot) {
      setOrderTotalWidgetData((prevState) => ({
        ...prevState,
        listData: {
          title: "Total",
          price: adjustedGrossTotal,
          //   orderSnapshot.grossTotal &&
          //   typeof orderSnapshot.grossTotal == "number"
          //     ? orderSnapshot.grossTotal
          //     : 0,

          save: orderSnapshot.discount,
        },
      }));
    }
  }, [orderSnapshot, location.pathname.split("/").includes("pricing")]);

  React.useEffect(() => {
    const fetchData = async () => {
      await dispatch(getAffiliateCreditBalance(currentUser?.id));
      await dispatch(getOrderSummarySnapshot());
    }
    fetchData();
  }, [cart, cartCount, location.pathname.split("/").includes("pricing")]);

  return <Widget widgetData={orderTotalWidgetData} />;
};

export default CartTotal;
