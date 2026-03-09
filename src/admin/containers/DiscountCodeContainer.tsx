import * as React from "react";
import { Routes, Route } from "react-router-dom";
import { withRouter } from "../../hoc/withRouter/withRouter";
// redux
import { connect } from "react-redux";
import { createStructuredSelector } from "reselect";
import QuantityView from "../pages/DiscountCode/QuantityView";

const DiscountCode = React.lazy(
  () => import("../pages/DiscountCode/DiscountCode")
);
const DiscountCodeList = React.lazy(
  () => import("../pages/DiscountCode/DiscountCodeList")
);

interface DiscountCodeContainerProps {}

interface DiscountCodeContainerState {}

class DiscountCodeContainer extends React.Component<
  DiscountCodeContainerProps,
  DiscountCodeContainerState
> {
  state = {};
  render() {
    return (
      <Routes>
        <Route path="/*" element={<DiscountCodeList />} />
        <Route path="/manage-discount-code/:id" element={<DiscountCode />} />
        <Route path ="/manage-discount-code/view/:id" element ={<QuantityView/>}/>

      </Routes>
    );
  }
}

const mapStateToProps = createStructuredSelector({
});

export default withRouter(connect(mapStateToProps)(DiscountCodeContainer));
